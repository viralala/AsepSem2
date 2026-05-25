"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Dna, Microscope, Zap, Shield, ArrowRight, FlaskConical } from "lucide-react";
import { ORGANISM_INFO, type Organism } from "@/lib/types";

const EXAMPLE_QUERIES = ["BRCA1", "TP53", "Alzheimer's disease", "APOE", "insulin", "EGFR"];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [organism, setOrganism] = useState<Organism | "">("");

  const handleSearch = (q?: string) => {
    const searchQ = q || query.trim();
    if (!searchQ) return;
    const params = new URLSearchParams({ q: searchQ });
    if (organism) params.set("organism", organism);
    router.push(`/search?${params}`);
  };

  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative px-4 pt-20 pb-24 sm:pt-32 sm:pb-32 text-center max-w-4xl mx-auto">
        {/* Background glow */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-teal-500/5 blur-3xl" />
        </div>

        <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/20 rounded-full px-4 py-1.5 text-sm text-teal-400 mb-6">
          <Dna className="w-4 h-4" />
          <span>Powered by NCBI · UniProt · Claude AI</span>
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-foreground mb-4">
          Explore the{" "}
          <span className="bg-gradient-to-r from-teal-400 to-blue-400 bg-clip-text text-transparent">
            genome
          </span>
          <br />with AI
        </h1>

        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Search genes, translate DNA, predict disease risk from your SNP data,
          and get plain-English explanations from an expert AI assistant.
        </p>

        {/* Search bar */}
        <div className="max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row gap-2 mb-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleSearch()}
                placeholder="Search gene, disease, or accession (e.g. BRCA1, TP53)…"
                className="w-full pl-11 pr-4 py-3.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 placeholder:text-muted-foreground"
              />
            </div>
            <select
              value={organism}
              onChange={e => setOrganism(e.target.value as Organism | "")}
              className="sm:w-40 px-3 py-3.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 text-foreground"
            >
              <option value="">All organisms</option>
              {(Object.entries(ORGANISM_INFO) as [Organism, typeof ORGANISM_INFO[Organism]][]).map(([key, info]) => (
                <option key={key} value={key}>{info.emoji} {info.label}</option>
              ))}
            </select>
            <button
              onClick={() => handleSearch()}
              className="px-6 py-3.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium text-sm transition-colors flex items-center gap-2"
            >
              Search
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Example queries */}
          <div className="flex flex-wrap justify-center gap-2">
            <span className="text-xs text-muted-foreground self-center">Try:</span>
            {EXAMPLE_QUERIES.map(q => (
              <button
                key={q}
                onClick={() => handleSearch(q)}
                className="text-xs px-3 py-1 bg-white/5 hover:bg-teal-500/10 border border-border hover:border-teal-500/30 rounded-full text-muted-foreground hover:text-teal-400 transition-all font-mono"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: <Search className="w-5 h-5 text-teal-400" />,
              title: "Gene Search",
              desc: "Query NCBI across 6 model organisms. Get gene cards with diseases, proteins, and chromosomal location.",
              href: "/search",
              color: "teal",
            },
            {
              icon: <Microscope className="w-5 h-5 text-blue-400" />,
              title: "Organism Browser",
              desc: "Explore reference genome stats, key genes, and sample sequences for human, mouse, zebrafish and more.",
              href: "/organisms",
              color: "blue",
            },
            {
              icon: <FlaskConical className="w-5 h-5 text-purple-400" />,
              title: "DNA Translator",
              desc: "Input any DNA or RNA sequence (or GenBank accession) and get a codon-by-codon animated translation.",
              href: "/tools/translate",
              color: "purple",
            },
            {
              icon: <Shield className="w-5 h-5 text-orange-400" />,
              title: "Risk Predictor",
              desc: "Upload your 23andMe SNP file. We'll cross-reference GWAS Catalog and generate a plain-English risk report.",
              href: "/tools/risk",
              color: "orange",
            },
          ].map(({ icon, title, desc, href, color }) => (
            <a
              key={href}
              href={href}
              className="glow-card bg-card border border-border rounded-xl p-5 hover:border-teal-500/30 transition-all group"
            >
              <div className={`w-10 h-10 rounded-xl bg-${color}-500/10 flex items-center justify-center mb-4`}>
                {icon}
              </div>
              <h3 className="font-semibold text-foreground mb-2 group-hover:text-teal-400 transition-colors">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              <div className="flex items-center gap-1 mt-4 text-xs text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity">
                <span>Explore</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Organism quick-nav */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <h2 className="text-xl font-semibold text-foreground mb-4">Browse by organism</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {(Object.entries(ORGANISM_INFO) as [Organism, typeof ORGANISM_INFO[Organism]][]).map(([key, info]) => (
            <a
              key={key}
              href={`/organisms?organism=${key}`}
              className="bg-card border border-border rounded-xl p-4 text-center hover:border-teal-500/40 hover:bg-teal-500/5 transition-all group"
            >
              <div className="text-3xl mb-2">{info.emoji}</div>
              <div className="font-medium text-sm group-hover:text-teal-400 transition-colors">{info.label}</div>
              <div className="text-xs text-muted-foreground italic mt-0.5">{info.latin}</div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
