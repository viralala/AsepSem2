import asyncio
import os
import xml.etree.ElementTree as ET
from typing import Any, Dict, List, Optional

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from models.schemas import GeneCard, GeneDetail
from services.cache_service import get_cached, set_cached

EUTILS_BASE = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils"
EMAIL = "bioai-app@example.com"
NCBI_API_KEY = os.getenv("NCBI_API_KEY", "")

ORGANISM_TAXIDS: Dict[str, str] = {
    "human": "9606",
    "mouse": "10090",
    "zebrafish": "7955",
    "drosophila": "7227",
    "c_elegans": "6239",
    "yeast": "4932",
}

_semaphore = asyncio.Semaphore(3)  # max 3 req/sec without API key, 10 with


def _base_params() -> Dict[str, str]:
    p = {"email": EMAIL, "tool": "BioAI"}
    if NCBI_API_KEY:
        p["api_key"] = NCBI_API_KEY
    return p


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=10))
async def _get(url: str, params: Dict) -> httpx.Response:
    async with _semaphore:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            # NCBI rate: 3/sec without key, 10/sec with key
            await asyncio.sleep(0.35 if not NCBI_API_KEY else 0.11)
            return resp


async def search_genes(
    query: str, organism: Optional[str] = None, max_results: int = 10
) -> List[GeneCard]:
    cache_key_params = {"q": query, "org": organism, "max": max_results}
    cached = await get_cached("gene_search", cache_key_params)
    if cached:
        return [GeneCard(**g) for g in cached]

    search_query = query
    if organism and organism in ORGANISM_TAXIDS:
        search_query = f"{query}[Gene Name] AND {ORGANISM_TAXIDS[organism]}[Taxonomy ID]"

    params = {
        **_base_params(),
        "db": "gene",
        "term": search_query,
        "retmax": max_results,
        "retmode": "json",
        "usehistory": "n",
    }
    resp = await _get(f"{EUTILS_BASE}/esearch.fcgi", params)
    data = resp.json()
    ids = data.get("esearchresult", {}).get("idlist", [])
    if not ids:
        return []

    genes = await _fetch_gene_summaries(ids)
    await set_cached("gene_search", cache_key_params, [g.model_dump() for g in genes])
    return genes


async def _fetch_gene_summaries(gene_ids: List[str]) -> List[GeneCard]:
    params = {
        **_base_params(),
        "db": "gene",
        "id": ",".join(gene_ids),
        "retmode": "json",
    }
    resp = await _get(f"{EUTILS_BASE}/esummary.fcgi", params)
    data = resp.json()
    result = data.get("result", {})
    cards = []
    for gid in gene_ids:
        entry = result.get(gid)
        if not entry or not isinstance(entry, dict):
            continue
        cards.append(_parse_gene_summary(gid, entry))
    return cards


def _parse_gene_summary(gene_id: str, entry: dict) -> GeneCard:
    organism_name = entry.get("organism", {}).get("scientificname", "Unknown")
    location = entry.get("maplocation", "") or entry.get("chromosome", "")
    diseases = []
    for pheno in entry.get("phenotypes", []):
        if isinstance(pheno, dict):
            diseases.append(pheno.get("phenotype", ""))
        elif isinstance(pheno, str):
            diseases.append(pheno)

    return GeneCard(
        gene_id=gene_id,
        name=entry.get("description", entry.get("name", "")),
        symbol=entry.get("name", ""),
        organism=organism_name,
        chromosome=entry.get("chromosome", None),
        location=location or None,
        summary=entry.get("summary", None),
        diseases=[d for d in diseases if d],
        proteins=[p for p in entry.get("nominalsymbol", "").split(",") if p.strip()],
        aliases=entry.get("otheraliases", "").split(",") if entry.get("otheraliases") else [],
    )


async def get_gene_detail(gene_id: str) -> Optional[GeneDetail]:
    cached = await get_cached("gene_detail", {"id": gene_id})
    if cached:
        return GeneDetail(**cached)

    params = {
        **_base_params(),
        "db": "gene",
        "id": gene_id,
        "retmode": "json",
    }
    resp = await _get(f"{EUTILS_BASE}/esummary.fcgi", params)
    data = resp.json()
    result = data.get("result", {})
    entry = result.get(gene_id)
    if not entry:
        return None

    card = _parse_gene_summary(gene_id, entry)
    # fetch full record for extra fields
    try:
        xml_params = {**_base_params(), "db": "gene", "id": gene_id, "retmode": "xml", "rettype": "gene_table"}
        xml_resp = await _get(f"{EUTILS_BASE}/efetch.fcgi", xml_params)
        refseq_ids = _extract_refseq_ids(xml_resp.text)
    except Exception:
        refseq_ids = []

    detail = GeneDetail(
        **card.model_dump(),
        refseq_ids=refseq_ids,
    )
    await set_cached("gene_detail", {"id": gene_id}, detail.model_dump())
    return detail


def _extract_refseq_ids(xml_text: str) -> List[str]:
    ids = []
    try:
        root = ET.fromstring(xml_text)
        for elem in root.iter():
            if elem.tag == "Seq-id_other" or "NM_" in (elem.text or ""):
                if elem.text and (elem.text.startswith("NM_") or elem.text.startswith("NP_")):
                    ids.append(elem.text)
    except Exception:
        pass
    return list(set(ids))[:10]


async def fetch_sequence(accession: str) -> Optional[str]:
    cached = await get_cached("sequence", {"acc": accession})
    if cached:
        return cached

    params = {
        **_base_params(),
        "db": "nucleotide",
        "id": accession,
        "rettype": "fasta",
        "retmode": "text",
    }
    resp = await _get(f"{EUTILS_BASE}/efetch.fcgi", params)
    if resp.status_code == 200 and resp.text:
        await set_cached("sequence", {"acc": accession}, resp.text)
        return resp.text
    return None


async def search_pubmed(query: str, max_results: int = 5) -> List[Dict[str, Any]]:
    cached = await get_cached("pubmed", {"q": query, "max": max_results})
    if cached:
        return cached

    params = {
        **_base_params(),
        "db": "pubmed",
        "term": query,
        "retmax": max_results,
        "retmode": "json",
    }
    resp = await _get(f"{EUTILS_BASE}/esearch.fcgi", params)
    ids = resp.json().get("esearchresult", {}).get("idlist", [])
    if not ids:
        return []

    sum_params = {**_base_params(), "db": "pubmed", "id": ",".join(ids), "retmode": "json"}
    sum_resp = await _get(f"{EUTILS_BASE}/esummary.fcgi", sum_params)
    result = sum_resp.json().get("result", {})
    articles = []
    for pid in ids:
        entry = result.get(pid, {})
        if isinstance(entry, dict):
            articles.append(
                {
                    "pmid": pid,
                    "title": entry.get("title", ""),
                    "authors": [a.get("name") for a in entry.get("authors", [])[:3]],
                    "journal": entry.get("source", ""),
                    "year": entry.get("pubdate", "")[:4],
                    "url": f"https://pubmed.ncbi.nlm.nih.gov/{pid}/",
                }
            )
    await set_cached("pubmed", {"q": query, "max": max_results}, articles)
    return articles
