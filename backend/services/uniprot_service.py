from typing import List, Optional

import httpx
from tenacity import retry, stop_after_attempt, wait_exponential

from models.schemas import ProteinData
from services.cache_service import get_cached, set_cached

UNIPROT_BASE = "https://rest.uniprot.org/uniprotkb"
ALPHAFOLD_BASE = "https://alphafold.ebi.ac.uk/api"


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8))
async def _get(url: str, params: dict = None) -> httpx.Response:
    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.get(url, params=params or {})
        resp.raise_for_status()
        return resp


async def get_protein_by_gene(gene_symbol: str, organism_taxid: str = "9606") -> Optional[ProteinData]:
    cache_key = {"gene": gene_symbol, "tax": organism_taxid}
    cached = await get_cached("uniprot_gene", cache_key)
    if cached:
        return ProteinData(**cached)

    params = {
        "query": f"gene_exact:{gene_symbol} AND organism_id:{organism_taxid} AND reviewed:true",
        "format": "json",
        "fields": "accession,gene_names,protein_name,organism_name,cc_function,ft_domain,cc_subcellular_location,sequence",
        "size": 1,
    }
    try:
        resp = await _get(f"{UNIPROT_BASE}/search", params)
        data = resp.json()
        results = data.get("results", [])
        if not results:
            # try unreviewed
            params["query"] = f"gene:{gene_symbol} AND organism_id:{organism_taxid}"
            resp = await _get(f"{UNIPROT_BASE}/search", params)
            data = resp.json()
            results = data.get("results", [])

        if not results:
            return None

        entry = results[0]
        protein = _parse_uniprot_entry(entry)
        await set_cached("uniprot_gene", cache_key, protein.model_dump())
        return protein
    except Exception:
        return None


async def get_protein_by_accession(accession: str) -> Optional[ProteinData]:
    cached = await get_cached("uniprot_acc", {"acc": accession})
    if cached:
        return ProteinData(**cached)

    try:
        resp = await _get(
            f"{UNIPROT_BASE}/{accession}",
            {"format": "json", "fields": "accession,gene_names,protein_name,organism_name,cc_function,ft_domain,cc_subcellular_location,sequence"},
        )
        entry = resp.json()
        protein = _parse_uniprot_entry(entry)
        await set_cached("uniprot_acc", {"acc": accession}, protein.model_dump())
        return protein
    except Exception:
        return None


def _parse_uniprot_entry(entry: dict) -> ProteinData:
    accession = entry.get("primaryAccession", "")
    gene_names = entry.get("genes", [])
    gene_name = gene_names[0].get("geneName", {}).get("value", "") if gene_names else ""

    protein_desc = entry.get("proteinDescription", {})
    rec_name = protein_desc.get("recommendedName", {})
    protein_name = rec_name.get("fullName", {}).get("value", "") if rec_name else ""
    if not protein_name:
        subs = protein_desc.get("submissionNames", [])
        if subs:
            protein_name = subs[0].get("fullName", {}).get("value", "")

    organism = entry.get("organism", {}).get("scientificName", "")

    comments = entry.get("comments", [])
    function_text = ""
    subcellular = []
    for c in comments:
        if c.get("commentType") == "FUNCTION":
            texts = c.get("texts", [])
            if texts:
                function_text = texts[0].get("value", "")
        if c.get("commentType") == "SUBCELLULAR LOCATION":
            for loc in c.get("subcellularLocations", []):
                loc_name = loc.get("location", {}).get("value", "")
                if loc_name:
                    subcellular.append(loc_name)

    features = entry.get("features", [])
    domains = [f.get("description", "") for f in features if f.get("type") == "Domain" and f.get("description")]

    seq_info = entry.get("sequence", {})
    sequence = seq_info.get("value", "")
    length = seq_info.get("length")

    alphafold_url = f"https://alphafold.ebi.ac.uk/entry/{accession}" if accession else None

    return ProteinData(
        accession=accession,
        name=protein_name,
        gene_name=gene_name,
        organism=organism,
        function=function_text or None,
        domains=domains,
        subcellular_locations=subcellular,
        alphafold_url=alphafold_url,
        sequence=sequence[:200] if sequence else None,
        length=length,
    )


async def get_alphafold_model_url(uniprot_accession: str) -> Optional[str]:
    cached = await get_cached("alphafold", {"acc": uniprot_accession})
    if cached:
        return cached

    try:
        resp = await _get(f"{ALPHAFOLD_BASE}/prediction/{uniprot_accession}")
        data = resp.json()
        if data and isinstance(data, list):
            pdb_url = data[0].get("pdbUrl")
            if pdb_url:
                await set_cached("alphafold", {"acc": uniprot_accession}, pdb_url)
                return pdb_url
    except Exception:
        pass
    return None
