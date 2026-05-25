from fastapi import APIRouter, HTTPException

from models.schemas import SequenceTranslateRequest, TranslationResult
from services import biopython_service, ncbi_service

router = APIRouter(prefix="/sequences", tags=["sequences"])


@router.post("/translate", response_model=TranslationResult)
async def translate_sequence(req: SequenceTranslateRequest):
    sequence = req.sequence.strip()

    # if accession provided, fetch from NCBI first
    if req.accession:
        fasta = await ncbi_service.fetch_sequence(req.accession)
        if not fasta:
            raise HTTPException(status_code=404, detail=f"Sequence {req.accession} not found")
        _, sequence = biopython_service.parse_fasta_sequence(fasta)

    if not sequence:
        raise HTTPException(status_code=400, detail="No sequence provided")

    # basic validation
    clean = biopython_service.clean_sequence(sequence)
    valid_chars = set("ACGTU")
    invalid = set(clean) - valid_chars
    if invalid:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid characters in sequence: {', '.join(invalid)}. Only A/C/G/T/U allowed.",
        )
    if len(clean) < 3:
        raise HTTPException(status_code=400, detail="Sequence too short (minimum 3 nucleotides)")

    try:
        result = biopython_service.translate_sequence(sequence, req.sequence_type)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")


@router.get("/fetch/{accession}")
async def fetch_sequence(accession: str):
    fasta = await ncbi_service.fetch_sequence(accession)
    if not fasta:
        raise HTTPException(status_code=404, detail=f"Sequence not found: {accession}")
    header, seq = biopython_service.parse_fasta_sequence(fasta)
    return {"accession": accession, "header": header, "sequence": seq, "fasta": fasta}


@router.post("/orfs")
async def find_orfs(req: SequenceTranslateRequest):
    sequence = req.sequence.strip()
    if req.accession:
        fasta = await ncbi_service.fetch_sequence(req.accession)
        if not fasta:
            raise HTTPException(status_code=404, detail="Sequence not found")
        _, sequence = biopython_service.parse_fasta_sequence(fasta)

    clean = biopython_service.clean_sequence(sequence)
    if len(clean) < 100:
        raise HTTPException(status_code=400, detail="Sequence must be at least 100 nt for ORF finding")

    orfs = biopython_service.find_orfs(clean)
    return {"orfs": orfs, "count": len(orfs)}
