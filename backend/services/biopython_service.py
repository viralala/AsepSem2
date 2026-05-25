import re
from typing import List, Tuple

from Bio.Seq import Seq
from Bio.SeqUtils import gc_fraction

from models.schemas import CodonEntry, TranslationResult

STANDARD_CODON_TABLE = {
    "TTT": "F", "TTC": "F", "TTA": "L", "TTG": "L",
    "CTT": "L", "CTC": "L", "CTA": "L", "CTG": "L",
    "ATT": "I", "ATC": "I", "ATA": "I", "ATG": "M",
    "GTT": "V", "GTC": "V", "GTA": "V", "GTG": "V",
    "TCT": "S", "TCC": "S", "TCA": "S", "TCG": "S",
    "CCT": "P", "CCC": "P", "CCA": "P", "CCG": "P",
    "ACT": "T", "ACC": "T", "ACA": "T", "ACG": "T",
    "GCT": "A", "GCC": "A", "GCA": "A", "GCG": "A",
    "TAT": "Y", "TAC": "Y", "TAA": "*", "TAG": "*",
    "CAT": "H", "CAC": "H", "CAA": "Q", "CAG": "Q",
    "AAT": "N", "AAC": "N", "AAA": "K", "AAG": "K",
    "GAT": "D", "GAC": "D", "GAA": "E", "GAG": "E",
    "TGT": "C", "TGC": "C", "TGA": "*", "TGG": "W",
    "CGT": "R", "CGC": "R", "CGA": "R", "CGG": "R",
    "AGT": "S", "AGC": "S", "AGA": "R", "AGG": "R",
    "GGT": "G", "GGC": "G", "GGA": "G", "GGG": "G",
}

START_CODONS = {"ATG"}
STOP_CODONS = {"TAA", "TAG", "TGA"}


def clean_sequence(seq: str) -> str:
    seq = seq.strip().upper()
    # strip FASTA header if present
    if seq.startswith(">"):
        lines = seq.split("\n")
        seq = "".join(lines[1:])
    # remove whitespace and numbers (GenBank format)
    seq = re.sub(r"[\s\d/]", "", seq)
    return seq


def dna_to_mrna(dna: str) -> str:
    return dna.replace("T", "U")


def translate_sequence(raw_seq: str, seq_type: str = "dna") -> TranslationResult:
    cleaned = clean_sequence(raw_seq)

    # convert RNA to DNA for processing
    working = cleaned.replace("U", "T")

    # use Biopython for translation
    bio_seq = Seq(working)
    mrna = str(bio_seq.transcribe())
    protein = str(bio_seq.translate(to_stop=False))

    gc = round(gc_fraction(bio_seq) * 100, 2)

    codons = _build_codon_table(working)

    fasta = f">Translation Result\n{protein}"

    return TranslationResult(
        input_sequence=raw_seq[:500],
        cleaned_sequence=cleaned,
        mrna_sequence=mrna,
        protein_sequence=protein,
        codons=codons,
        length_nt=len(cleaned),
        length_aa=len(protein),
        gc_content=gc,
        fasta=fasta,
    )


def _build_codon_table(dna: str) -> List[CodonEntry]:
    entries = []
    for i in range(0, len(dna) - 2, 3):
        codon = dna[i : i + 3]
        if len(codon) < 3:
            break
        aa = STANDARD_CODON_TABLE.get(codon, "?")
        entries.append(
            CodonEntry(
                codon=codon,
                amino_acid=aa,
                position=i,
                is_start=codon in START_CODONS,
                is_stop=codon in STOP_CODONS,
            )
        )
    return entries


def parse_fasta_sequence(fasta_text: str) -> Tuple[str, str]:
    """Returns (header, sequence)."""
    lines = fasta_text.strip().split("\n")
    header = lines[0].lstrip(">") if lines[0].startswith(">") else ""
    seq = "".join(l.strip() for l in lines[1:] if not l.startswith(">"))
    return header, seq


def find_orfs(dna: str, min_length: int = 100) -> List[dict]:
    """Find all open reading frames in all 6 frames."""
    dna = clean_sequence(dna)
    orfs = []
    seq = Seq(dna)
    for strand, nuc in [(+1, seq), (-1, seq.reverse_complement())]:
        for frame in range(3):
            trans = str(nuc[frame:].translate())
            aa_start = 0
            while True:
                m_pos = trans.find("M", aa_start)
                if m_pos == -1:
                    break
                stop_pos = trans.find("*", m_pos)
                if stop_pos == -1:
                    stop_pos = len(trans)
                length = stop_pos - m_pos
                if length >= min_length // 3:
                    orfs.append(
                        {
                            "strand": strand,
                            "frame": frame + 1,
                            "start_aa": m_pos,
                            "end_aa": stop_pos,
                            "length_aa": length,
                            "sequence": trans[m_pos:stop_pos],
                        }
                    )
                aa_start = stop_pos + 1
    return sorted(orfs, key=lambda x: x["length_aa"], reverse=True)[:10]
