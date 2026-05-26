"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Database, Dna, Search } from "lucide-react";
import { Organism, ORGANISM_INFO, ORGANISM_GENOME_STATS } from "@/lib/types";
import { cn } from "@/lib/utils";

const KEY_GENES: Record<Organism, { symbol: string; function: string; geneId: string }[]> = {
  human: [
    { symbol: "TP53", function: "Tumor suppressor", geneId: "7157" },
    { symbol: "BRCA1", function: "DNA repair", geneId: "672" },
    { symbol: "EGFR", function: "Cell signaling", geneId: "1956" },
    { symbol: "APOE", function: "Lipid transport / AD risk", geneId: "348" },
  ],
  mouse: [
    { symbol: "Trp53", function: "Tumor suppressor (p53)", geneId: "22059" },
    { symbol: "Brca1", function: "DNA repair", geneId: "12189" },
    { symbol: "Pax6", function: "Eye & brain dev.", geneId: "18508" },
    { symbol: "Oct4", function: "Pluripotency", geneId: "18999" },
  ],
  zebrafish: [
    { symbol: "tp53", function: "Tumor suppressor", geneId: "30590" },
    { symbol: "pax6a", function: "Eye development", geneId: "30553" },
    { symbol: "sox10", function: "Neural crest", geneId: "64279" },
    { symbol: "shha", function: "Hedgehog signaling", geneId: "30419" },
  ],
  drosophila: [
    { symbol: "p53", function: "Tumor suppressor", geneId: "43707" },
    { symbol: "hh", function: "Hedgehog pathway", geneId: "41559" },
    { symbol: "Notch", function: "Cell fate", geneId: "42343" },
    { symbol: "eve", function: "Segmentation", geneId: "36039" },
  ],
  c_elegans: [
    { symbol: "cep-1", function: "p53 homolog", geneId: "174740" },
    { symbol: "lin-12", function: "Notch signaling", geneId: "181336" },
    { symbol: "daf-16", function: "FOXO longevity", geneId: "181348" },
    { symbol: "unc-22", function: "Muscle structure", geneId: "178530" },
  ],
  yeast: [
    { symbol: "RAD51", function: "DNA repair", geneId: "851524" },
    { symbol: "CDC28", function: "Cell cycle CDK", geneId: "850800" },
    { symbol: "TOR1", function: "TORC1 kinase", geneId: "851312" },
    { symbol: "ACT1", function: "Actin", geneId: "850504" },
  ],
};

const SAMPLE_FASTAS: Record<Organism, { label: string; accession: string }[]> = {
  human: [{ label: "TP53 mRNA (NM_000546)", accession: "NM_000546" }],
  mouse: [{ label: "Trp53 mRNA (NM_011640)", accession: "NM_011640" }],
  zebrafish: [{ label: "tp53 mRNA (NM_131327)", accession: "NM_131327" }],
  drosophila: [{ label: "hh mRNA (NM_057254)", accession: "NM_057254" }],
  c_elegans: [{ label: "cep-1 mRNA (NM_170997)", accession: "NM_170997" }],
  yeast: [{ label: "ACT1 mRNA (NM_001183582)", accession: "NM_001183582" }],
};

export function OrganismBrowser({ initialOrganism = "human" }: { initialOrganism?: string }) {
  const [active, setActive] = useState<Organism>((initialOrganism as Organism) || "human");
  const router = useRouter();
  const info = ORGANISM_INFO[active];
  const stats = ORGANISM_GENOME_STATS[active];
  const genes = KEY_GENES[active];

  return (
    <div className="space-y-4">
      {/* Organism tabs */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(ORGANISM_INFO) as Organism[]).map(org => (
          <button
            key={org}
            onClick={() => setActive(org)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
              active === org
                ? "bg-teal-600 text-white shadow-lg shadow-teal-900/50"
                : "glass-card text-muted-foreground hover:text-foreground hover:border-teal-500/30"
            )}
          >
            <span>{ORGANISM_INFO[org].emoji}</span>
            <span>{ORGANISM_INFO[org].label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Genome stats */}
        <div className="glass-card rounded-xl p-5 col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center text-2xl">
              {info.emoji}
            </div>
            <div>
              <h3 className="font-semibold">{info.label}</h3>
              <p className="text-xs text-muted-foreground italic">{info.latin}</p>
            </div>
          </div>
          <p className="text-sm text-foreground/70 leading-relaxed mb-4">{stats.description}</p>
          <div className="space-y-2.5">
            {[
              { label: "Genome Size", value: stats.genome_size },
              { label: "Chromosomes", value: stats.chromosomes },
              { label: "Protein-coding genes", value: stats.genes },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-mono text-teal-400 text-xs">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Key genes */}
        <div className="glass-card rounded-xl p-5 col-span-1">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Dna className="w-4 h-4 text-teal-400" />
            Key Genes
          </h4>
          <div className="space-y-2">
            {genes.map(g => (
              <button
                key={g.geneId}
                onClick={() => router.push(`/gene/${g.geneId}`)}
                className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-teal-500/5 border border-transparent hover:border-teal-500/20 transition-all text-left group"
              >
                <div>
                  <span className="font-mono text-teal-400 font-medium text-sm group-hover:text-teal-300">
                    {g.symbol}
                  </span>
                  <p className="text-xs text-muted-foreground mt-0.5">{g.function}</p>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-teal-400 transition-colors" />
              </button>
            ))}
          </div>
          <button
            onClick={() => router.push(`/search?q=${info.label}&organism=${active}`)}
            className="w-full mt-3 flex items-center justify-center gap-2 text-xs text-teal-400 hover:text-teal-300 py-2 border border-teal-500/20 rounded-lg hover:bg-teal-500/5 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            Search all {info.label} genes
          </button>
        </div>

        {/* Sample sequences */}
        <div className="glass-card rounded-xl p-5 col-span-1">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-400" />
            Sample Sequences
          </h4>
          <div className="space-y-2">
            {SAMPLE_FASTAS[active].map(s => (
              <div key={s.accession} className="p-3 bg-navy-800/40 glass-card rounded-lg">
                <p className="text-xs text-foreground/80 mb-2">{s.label}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push(`/tools/translate?accession=${s.accession}`)}
                    className="flex-1 text-xs bg-teal-600/20 hover:bg-teal-600/30 text-teal-300 border border-teal-500/20 rounded-md py-1.5 transition-colors"
                  >
                    Translate
                  </button>
                  <a
                    href={`https://www.ncbi.nlm.nih.gov/nuccore/${s.accession}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-xs bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/20 rounded-md py-1.5 text-center transition-colors"
                  >
                    NCBI →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
