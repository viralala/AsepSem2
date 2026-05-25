import { Database, Bot, Shield, ExternalLink } from "lucide-react";

const DATA_SOURCES = [
  { name: "NCBI E-utilities", desc: "Gene, nucleotide, and PubMed databases", url: "https://www.ncbi.nlm.nih.gov/home/develop/api/" },
  { name: "UniProt REST API", desc: "Protein function, domains, and subcellular location", url: "https://www.uniprot.org/help/api" },
  { name: "GWAS Catalog (EBI)", desc: "Genome-wide association study data for SNP risk analysis", url: "https://www.ebi.ac.uk/gwas/" },
  { name: "AlphaFold (DeepMind / EMBL-EBI)", desc: "AI-predicted 3D protein structures", url: "https://alphafold.ebi.ac.uk/" },
  { name: "Anthropic Claude", desc: "AI explanations and report generation", url: "https://www.anthropic.com/" },
  { name: "Biopython", desc: "Sequence manipulation and translation", url: "https://biopython.org/" },
];

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-foreground mb-4">About BioAI</h1>
      <p className="text-lg text-muted-foreground leading-relaxed mb-12">
        BioAI is an open educational platform that makes genomic data accessible to everyone —
        from students encountering genetics for the first time to researchers who need rapid data retrieval.
      </p>

      <div className="space-y-8">
        {/* Mission */}
        <section className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground mb-3">Mission</h2>
          <p className="text-sm text-foreground/70 leading-relaxed">
            Public genomic databases like NCBI and UniProt contain an extraordinary wealth of knowledge,
            but navigating them requires expertise most people don't have. BioAI bridges that gap by
            combining real-time database queries with AI-powered explanations, interactive tools, and
            a clean interface designed for clarity.
          </p>
        </section>

        {/* Features */}
        <section className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Database className="w-4 h-4 text-teal-400" />
            What you can do
          </h2>
          <ul className="space-y-2 text-sm text-foreground/70">
            {[
              "Search 6 model organism genomes via NCBI (human, mouse, zebrafish, fruit fly, C. elegans, yeast)",
              "View protein structure, function, and domains from UniProt + AlphaFold",
              "Translate any DNA or RNA sequence to protein with codon-by-codon animation",
              "Upload 23andMe SNP data for GWAS-backed trait associations",
              "Chat with an AI assistant that adapts to your expertise level",
            ].map((item, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="text-teal-400 mt-0.5">·</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Data sources */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-400" />
            Data Sources
          </h2>
          <div className="space-y-2">
            {DATA_SOURCES.map(({ name, desc, url }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start justify-between p-4 bg-card border border-border rounded-xl hover:border-teal-500/30 hover:bg-teal-500/5 transition-all group"
              >
                <div>
                  <p className="font-medium text-sm text-foreground group-hover:text-teal-400 transition-colors">{name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground group-hover:text-teal-400 mt-0.5 shrink-0 transition-colors" />
              </a>
            ))}
          </div>
        </section>

        {/* AI disclaimer */}
        <section className="bg-card border border-border rounded-xl p-6">
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <Bot className="w-4 h-4 text-purple-400" />
            AI Disclaimer
          </h2>
          <p className="text-sm text-foreground/70 leading-relaxed">
            The BioAI chatbot uses Anthropic's Claude to generate explanations. While the AI is
            knowledgeable, it can make mistakes. Always verify important scientific information
            against primary literature and authoritative databases.
          </p>
        </section>

        {/* Medical disclaimer */}
        <section className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-yellow-300 mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-yellow-400" />
            Medical Disclaimer
          </h2>
          <p className="text-sm text-yellow-200/80 leading-relaxed">
            BioAI is strictly for educational and research purposes. Nothing on this platform
            constitutes medical advice, diagnosis, or treatment recommendations. The SNP risk
            predictor produces statistical associations from population studies — these are not
            predictive of individual health outcomes. Always consult a qualified healthcare
            professional or genetic counselor for medical guidance.
          </p>
        </section>
      </div>
    </div>
  );
}
