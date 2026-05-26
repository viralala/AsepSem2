from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/organisms", tags=["organisms"])

ORGANISM_DATA = {
    "human": {
        "name": "Human",
        "latin": "Homo sapiens",
        "taxid": "9606",
        "genome_size": "~3.2 Gb",
        "chromosomes": "46 (23 pairs)",
        "genes": "~20,000 protein-coding",
        "description": "The primary model organism for human disease research. The Human Genome Project was completed in 2003.",
        "key_genes": [
            {"symbol": "TP53", "function": "Tumor suppressor", "gene_id": "7157"},
            {"symbol": "BRCA1", "function": "DNA repair", "gene_id": "672"},
            {"symbol": "EGFR", "function": "Cell signaling", "gene_id": "1956"},
            {"symbol": "APOE", "function": "Lipid transport / AD risk", "gene_id": "348"},
        ],
    },
    "mouse": {
        "name": "Mouse",
        "latin": "Mus musculus",
        "taxid": "10090",
        "genome_size": "~2.5 Gb",
        "chromosomes": "40 (20 pairs)",
        "genes": "~23,000 protein-coding",
        "description": "Shares ~85% of protein-coding genes with humans. Essential for in vivo disease modeling and drug testing.",
        "key_genes": [
            {"symbol": "Trp53", "function": "Tumor suppressor (p53)", "gene_id": "22059"},
            {"symbol": "Brca1", "function": "DNA repair", "gene_id": "12189"},
            {"symbol": "Pax6", "function": "Eye & brain dev.", "gene_id": "18508"},
            {"symbol": "Oct4", "function": "Pluripotency", "gene_id": "18999"},
        ],
    },
    "zebrafish": {
        "name": "Zebrafish",
        "latin": "Danio rerio",
        "taxid": "7955",
        "genome_size": "~1.4 Gb",
        "chromosomes": "50 (25 pairs)",
        "genes": "~26,000 protein-coding",
        "description": "Transparent embryos enable real-time in vivo imaging. ~70% of human disease genes have a zebrafish ortholog.",
        "key_genes": [
            {"symbol": "tp53", "function": "Tumor suppressor", "gene_id": "30590"},
            {"symbol": "pax6a", "function": "Eye development", "gene_id": "30553"},
            {"symbol": "sox10", "function": "Neural crest", "gene_id": "64279"},
            {"symbol": "shha", "function": "Hedgehog signaling", "gene_id": "30419"},
        ],
    },
    "drosophila": {
        "name": "Fruit Fly",
        "latin": "Drosophila melanogaster",
        "taxid": "7227",
        "genome_size": "~140 Mb",
        "chromosomes": "8 (4 pairs)",
        "genes": "~14,000 protein-coding",
        "description": "A cornerstone of genetics for 100+ years. Short generation time, powerful genetic tools. ~60% of disease genes conserved.",
        "key_genes": [
            {"symbol": "p53", "function": "Tumor suppressor", "gene_id": "43707"},
            {"symbol": "hh", "function": "Hedgehog pathway", "gene_id": "41559"},
            {"symbol": "Notch", "function": "Cell fate", "gene_id": "42343"},
            {"symbol": "eve", "function": "Segmentation", "gene_id": "36039"},
        ],
    },
    "c_elegans": {
        "name": "C. elegans",
        "latin": "Caenorhabditis elegans",
        "taxid": "6239",
        "genome_size": "~100 Mb",
        "chromosomes": "12 (6 pairs)",
        "genes": "~20,000 protein-coding",
        "description": "First animal with complete cell lineage map and nervous system connectome. Only 959 somatic cells.",
        "key_genes": [
            {"symbol": "cep-1", "function": "p53 homolog", "gene_id": "174740"},
            {"symbol": "lin-12", "function": "Notch signaling", "gene_id": "181336"},
            {"symbol": "daf-16", "function": "FOXO longevity", "gene_id": "172981"},
            {"symbol": "unc-22", "function": "Muscle structure", "gene_id": "178530"},
        ],
    },
    "yeast": {
        "name": "Yeast",
        "latin": "Saccharomyces cerevisiae",
        "taxid": "4932",
        "genome_size": "~12 Mb",
        "chromosomes": "32 (16 pairs)",
        "genes": "~6,000 protein-coding",
        "description": "Simplest eukaryote with all essential cell processes. Nobel-winning research in cell cycle, protein secretion.",
        "key_genes": [
            {"symbol": "RAD51", "function": "DNA repair", "gene_id": "851524"},
            {"symbol": "CDC28", "function": "Cell cycle CDK", "gene_id": "850800"},
            {"symbol": "TOR1", "function": "TORC1 kinase", "gene_id": "851312"},
            {"symbol": "ACT1", "function": "Actin", "gene_id": "850504"},
        ],
    },
}


@router.get("/")
async def list_organisms():
    """List all available model organisms."""
    return {
        name: {
            "name": data["name"],
            "latin": data["latin"],
            "taxid": data["taxid"],
        }
        for name, data in ORGANISM_DATA.items()
    }


@router.get("/{name}")
async def get_organism(name: str):
    """Get genome stats, key genes, and info for a model organism."""
    org_data = ORGANISM_DATA.get(name.lower())
    if not org_data:
        available = ", ".join(ORGANISM_DATA.keys())
        raise HTTPException(
            status_code=404,
            detail=f"Organism '{name}' not found. Available: {available}",
        )
    return org_data
