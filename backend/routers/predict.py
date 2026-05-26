import asyncio
import os
import re
from typing import List

import google.generativeai as genai
import httpx
from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from tenacity import retry, stop_after_attempt, wait_exponential

from models.schemas import GWASAssociation, RiskReport, SNPEntry, UserType

router = APIRouter(prefix="/predict", tags=["predict"])

GWAS_BASE = "https://www.ebi.ac.uk/gwas/rest/api"
DISCLAIMER = (
    "⚠️ MEDICAL DISCLAIMER: This tool is for educational purposes only. "
    "Results are not medical advice and should not be used for clinical decision-making. "
    "Consult a qualified healthcare professional or genetic counselor for medical guidance. "
    "Statistical associations do not mean you will or will not develop a condition."
)


def parse_23andme_file(content: str) -> List[SNPEntry]:
    snps = []
    for line in content.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = re.split(r"\s+", line)
        if len(parts) < 4:
            continue
        rsid, chrom, pos, genotype = parts[0], parts[1], parts[2], parts[3]
        if not rsid.startswith("rs"):
            continue
        snps.append(SNPEntry(rsid=rsid, chromosome=chrom, position=pos, genotype=genotype))
    return snps


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8))
async def _query_gwas(rsid: str) -> List[GWASAssociation]:
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(
            f"{GWAS_BASE}/singleNucleotidePolymorphisms/{rsid}/associations",
            headers={"Accept": "application/json"},
        )
        if resp.status_code == 404:
            return []
        resp.raise_for_status()
        data = resp.json()

    associations = []
    for item in data.get("_embedded", {}).get("associations", []):
        trait = ""
        for eco in item.get("efoTraits", []):
            trait = eco.get("trait", "")
            break
        risk_allele = ""
        for locus in item.get("loci", []):
            for allele in locus.get("strongestRiskAlleles", []):
                risk_allele = allele.get("riskAlleleName", "").split("-")[-1]
                break

        associations.append(
            GWASAssociation(
                rsid=rsid,
                trait=trait,
                p_value=str(item.get("pvalue", "")),
                odds_ratio=str(item.get("orPerCopyNum", "")),
                risk_allele=risk_allele,
            )
        )
    return associations


async def _generate_report(associations: List[GWASAssociation], user_type: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or not associations:
        if not associations:
            return "No significant genetic associations were found in your uploaded data based on the GWAS Catalog."
        return "AI report generation is unavailable (API key not configured)."

    genai.configure(api_key=api_key)
    model = genai.GenerativeModel("gemini-2.0-flash")

    assoc_text = "\n".join(
        f"- {a.rsid}: associated with '{a.trait}' "
        f"(p={a.p_value}, OR={a.odds_ratio}, risk allele={a.risk_allele})"
        for a in associations[:30]
    )

    depth = {
        "layperson": "Use simple, reassuring language. Avoid technical terms. Emphasize that these are statistical associations, not certainties.",
        "student": "Use clear scientific language appropriate for a biology student. Explain what p-values and odds ratios mean.",
        "researcher": "Use precise scientific language. Include details about effect sizes, confidence intervals, and study limitations.",
    }.get(user_type, "Use simple language.")

    prompt = f"""Based on these GWAS associations found in a user's SNP data, generate an educational summary report.

{depth}

GWAS Associations found:
{assoc_text}

Write a clear, organized report covering:
1. Overview of findings (how many associations, what categories of traits)
2. Notable associations (if any), explained clearly
3. Important caveats about polygenic risk and GWAS limitations
4. What the user should/shouldn't do with this information

Keep it under 400 words. Do NOT provide specific medical advice."""

    try:
        response = await asyncio.to_thread(model.generate_content, prompt)
        return response.text
    except Exception:
        return "AI report generation failed. Please review the raw associations above."


@router.post("/snp-risk", response_model=RiskReport)
async def snp_risk_predict(
    file: UploadFile = File(..., description="23andMe raw data .txt file"),
    user_type: str = Form(default="layperson"),
):
    if not file.filename.endswith(".txt"):
        raise HTTPException(status_code=400, detail="Please upload a .txt file (23andMe format)")

    content_bytes = await file.read()
    if len(content_bytes) > 10 * 1024 * 1024:  # 10MB limit
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")

    content = content_bytes.decode("utf-8", errors="replace")
    snps = parse_23andme_file(content)

    if not snps:
        raise HTTPException(status_code=400, detail="No valid SNP entries found in file. Check the file format.")

    # Query GWAS in parallel batches of 10 (much faster than sequential)
    all_associations: List[GWASAssociation] = []
    batch_size = 10
    for i in range(0, min(len(snps), 100), batch_size):
        batch = snps[i : i + batch_size]
        tasks = [_query_gwas(snp.rsid) for snp in batch]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        for result in results:
            if isinstance(result, list):
                all_associations.extend(result)

    # deduplicate by trait
    seen_traits: set = set()
    unique_associations = []
    for a in all_associations:
        if a.trait and a.trait not in seen_traits:
            seen_traits.add(a.trait)
            unique_associations.append(a)

    ai_report = await _generate_report(unique_associations, user_type)

    return RiskReport(
        snps_analyzed=len(snps),
        associations_found=unique_associations[:50],
        ai_report=ai_report,
        disclaimer=DISCLAIMER,
    )
