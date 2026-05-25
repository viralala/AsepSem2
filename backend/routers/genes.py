from typing import List, Optional

from fastapi import APIRouter, HTTPException, Query

from models.schemas import GeneCard, GeneDetail, Organism
from services import ncbi_service, uniprot_service
from services.ncbi_service import ORGANISM_TAXIDS

router = APIRouter(prefix="/genes", tags=["genes"])


@router.get("/search", response_model=List[GeneCard])
async def search_genes(
    q: str = Query(..., min_length=1, description="Gene name, symbol, or disease keyword"),
    organism: Optional[Organism] = Query(None, description="Filter by model organism"),
    max_results: int = Query(10, ge=1, le=50),
):
    try:
        results = await ncbi_service.search_genes(
            query=q,
            organism=organism.value if organism else None,
            max_results=max_results,
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"NCBI query failed: {str(e)}")


@router.get("/{gene_id}", response_model=GeneDetail)
async def get_gene_detail(gene_id: str):
    detail = await ncbi_service.get_gene_detail(gene_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Gene {gene_id} not found")
    return detail


@router.get("/{gene_id}/protein")
async def get_gene_protein(gene_id: str, organism: Optional[str] = Query("human")):
    detail = await ncbi_service.get_gene_detail(gene_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Gene not found")

    taxid = ORGANISM_TAXIDS.get(organism, "9606")
    protein = await uniprot_service.get_protein_by_gene(detail.symbol, taxid)
    if not protein:
        raise HTTPException(status_code=404, detail="No UniProt entry found for this gene")

    # also try to get AlphaFold URL
    if protein.accession:
        af_url = await uniprot_service.get_alphafold_model_url(protein.accession)
        if af_url:
            protein.alphafold_url = af_url

    return protein


@router.get("/{gene_id}/publications")
async def get_gene_publications(gene_id: str, max_results: int = Query(5, ge=1, le=20)):
    detail = await ncbi_service.get_gene_detail(gene_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Gene not found")

    query = f"{detail.symbol}[Gene Name] AND {detail.organism}[Organism]"
    articles = await ncbi_service.search_pubmed(query, max_results)
    return {"gene_id": gene_id, "symbol": detail.symbol, "articles": articles}
