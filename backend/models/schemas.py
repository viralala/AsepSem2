from pydantic import BaseModel, Field
from typing import Optional, List, Any
from enum import Enum


class UserType(str, Enum):
    student = "student"
    researcher = "researcher"
    layperson = "layperson"


class Organism(str, Enum):
    human = "human"
    mouse = "mouse"
    zebrafish = "zebrafish"
    drosophila = "drosophila"
    c_elegans = "c_elegans"
    yeast = "yeast"


class GeneSearchRequest(BaseModel):
    query: str
    organism: Optional[Organism] = None
    db: str = "gene"
    max_results: int = Field(default=10, le=50)


class GeneCard(BaseModel):
    gene_id: str
    name: str
    symbol: str
    organism: str
    chromosome: Optional[str] = None
    location: Optional[str] = None
    summary: Optional[str] = None
    diseases: List[str] = []
    proteins: List[str] = []
    aliases: List[str] = []
    source: str = "NCBI"


class GeneDetail(GeneCard):
    full_description: Optional[str] = None
    go_terms: List[str] = []
    pathways: List[str] = []
    refseq_ids: List[str] = []
    pubmed_ids: List[str] = []


class SequenceTranslateRequest(BaseModel):
    sequence: str
    sequence_type: str = "dna"  # dna, rna
    accession: Optional[str] = None


class CodonEntry(BaseModel):
    codon: str
    amino_acid: str
    position: int
    is_start: bool = False
    is_stop: bool = False


class TranslationResult(BaseModel):
    input_sequence: str
    cleaned_sequence: str
    mrna_sequence: str
    protein_sequence: str
    codons: List[CodonEntry]
    length_nt: int
    length_aa: int
    gc_content: float
    fasta: str


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    user_type: UserType = UserType.layperson
    context: Optional[str] = None  # e.g. "gene:BRCA1" or "organism:human"


class ChatResponse(BaseModel):
    reply: str
    tokens_used: int


class SNPRiskRequest(BaseModel):
    file_content: str  # raw text content of 23andMe file
    user_type: UserType = UserType.layperson


class SNPEntry(BaseModel):
    rsid: str
    chromosome: str
    position: str
    genotype: str


class GWASAssociation(BaseModel):
    rsid: str
    trait: str
    p_value: Optional[str] = None
    odds_ratio: Optional[str] = None
    risk_allele: Optional[str] = None


class RiskReport(BaseModel):
    snps_analyzed: int
    associations_found: List[GWASAssociation]
    ai_report: str
    disclaimer: str


class ProteinData(BaseModel):
    accession: str
    name: str
    gene_name: Optional[str] = None
    organism: Optional[str] = None
    function: Optional[str] = None
    domains: List[str] = []
    subcellular_locations: List[str] = []
    alphafold_url: Optional[str] = None
    sequence: Optional[str] = None
    length: Optional[int] = None


class CacheEntry(BaseModel):
    key: str
    value: Any
    source: str
    expires_at: Optional[str] = None
