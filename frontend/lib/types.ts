export type Organism = "human" | "mouse" | "zebrafish" | "drosophila" | "c_elegans" | "yeast";
export type UserType = "layperson" | "student" | "researcher";

export interface GeneCard {
  gene_id: string;
  name: string;
  symbol: string;
  organism: string;
  chromosome?: string;
  location?: string;
  summary?: string;
  diseases: string[];
  proteins: string[];
  aliases: string[];
  source: string;
}

export interface GeneDetail extends GeneCard {
  full_description?: string;
  go_terms: string[];
  pathways: string[];
  refseq_ids: string[];
  pubmed_ids: string[];
}

export interface CodonEntry {
  codon: string;
  amino_acid: string;
  position: number;
  is_start: boolean;
  is_stop: boolean;
}

export interface TranslationResult {
  input_sequence: string;
  cleaned_sequence: string;
  mrna_sequence: string;
  protein_sequence: string;
  codons: CodonEntry[];
  length_nt: number;
  length_aa: number;
  gc_content: number;
  fasta: string;
}

export interface ProteinData {
  accession: string;
  name: string;
  gene_name?: string;
  organism?: string;
  function?: string;
  domains: string[];
  subcellular_locations: string[];
  alphafold_url?: string;
  sequence?: string;
  length?: number;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface GWASAssociation {
  rsid: string;
  trait: string;
  p_value?: string;
  odds_ratio?: string;
  risk_allele?: string;
}

export interface RiskReport {
  snps_analyzed: number;
  associations_found: GWASAssociation[];
  ai_report: string;
  disclaimer: string;
}

export const ORGANISM_INFO: Record<Organism, { label: string; latin: string; emoji: string; taxid: string }> = {
  human: { label: "Human", latin: "Homo sapiens", emoji: "🧬", taxid: "9606" },
  mouse: { label: "Mouse", latin: "Mus musculus", emoji: "🐭", taxid: "10090" },
  zebrafish: { label: "Zebrafish", latin: "Danio rerio", emoji: "🐟", taxid: "7955" },
  drosophila: { label: "Fruit Fly", latin: "Drosophila melanogaster", emoji: "🪰", taxid: "7227" },
  c_elegans: { label: "C. elegans", latin: "Caenorhabditis elegans", emoji: "🐛", taxid: "6239" },
  yeast: { label: "Yeast", latin: "Saccharomyces cerevisiae", emoji: "🍞", taxid: "4932" },
};

export const ORGANISM_GENOME_STATS: Record<Organism, { genome_size: string; chromosomes: string; genes: string; description: string }> = {
  human: {
    genome_size: "~3.2 Gb",
    chromosomes: "46 (23 pairs)",
    genes: "~20,000 protein-coding",
    description: "The primary model organism for human disease research. The Human Genome Project was completed in 2003.",
  },
  mouse: {
    genome_size: "~2.5 Gb",
    chromosomes: "40 (20 pairs)",
    genes: "~23,000 protein-coding",
    description: "Shares ~85% of protein-coding genes with humans. Essential for in vivo disease modeling and drug testing.",
  },
  zebrafish: {
    genome_size: "~1.4 Gb",
    chromosomes: "50 (25 pairs)",
    genes: "~26,000 protein-coding",
    description: "Transparent embryos enable real-time in vivo imaging. ~70% of human disease genes have a zebrafish ortholog.",
  },
  drosophila: {
    genome_size: "~140 Mb",
    chromosomes: "8 (4 pairs)",
    genes: "~14,000 protein-coding",
    description: "A cornerstone of genetics for 100+ years. Short generation time, powerful genetic tools. ~60% of disease genes conserved.",
  },
  c_elegans: {
    genome_size: "~100 Mb",
    chromosomes: "12 (6 pairs)",
    genes: "~20,000 protein-coding",
    description: "First animal with complete cell lineage map and nervous system connectome. Only 959 somatic cells.",
  },
  yeast: {
    genome_size: "~12 Mb",
    chromosomes: "32 (16 pairs)",
    genes: "~6,000 protein-coding",
    description: "Simplest eukaryote with all essential cell processes. Nobel-winning research in cell cycle, protein secretion.",
  },
};
