"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Play, RotateCcw, Download, ChevronRight, AlertCircle, Loader2, Zap } from "lucide-react";
import { CodonEntry, TranslationResult } from "@/lib/types";
import { SequenceViewer } from "@/components/SequenceViewer";
import { GenomicChatbot } from "@/components/GenomicChatbot";
import { apiFetch } from "@/lib/utils";
import { cn } from "@/lib/utils";

const SAMPLE_SEQ =
  "ATGGACTACAAAGACCATGACGGTGATTATAAAGATCATGACATCGATTACAAGGATGACGATGACAAGTAA";

// ----- CodonCell -----
function CodonCell({ codon, active }: { codon: CodonEntry; active: boolean }) {
  const bases = codon.codon.split("");
  const baseColors: Record<string, string> = {
    A: "text-bio-a",
    T: "text-bio-t",
    G: "text-bio-g",
    C: "text-bio-c",
  };
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-lg px-2 py-1.5 border transition-all text-center min-w-[52px]",
        codon.is_start && "bg-green-500/15 border-green-500/40",
        codon.is_stop && "bg-orange-500/15 border-orange-500/40",
        !codon.is_start && !codon.is_stop && "bg-muted border-border",
        active && "scale-110 shadow-lg shadow-teal-900/50 border-teal-400 animate-codon-flash"
      )}
    >
      <div className="font-mono text-xs font-bold tracking-wider">
        {bases.map((b, i) => (
          <span key={i} className={baseColors[b] || "text-foreground"}>
            {b}
          </span>
        ))}
      </div>
      <div className="text-xs text-muted-foreground mt-0.5 font-mono">
        {codon.is_stop ? "STOP" : codon.amino_acid}
      </div>
    </div>
  );
}

// ----- Main Content (uses useSearchParams — must be inside Suspense) -----
function TranslateContent() {
  const searchParams = useSearchParams();
  const initAccession = searchParams.get("accession") || "";

  const [sequence, setSequence] = useState(initAccession ? "" : SAMPLE_SEQ);
  const [accession, setAccession] = useState(initAccession);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [animating, setAnimating] = useState(false);
  const [activeCodon, setActiveCodon] = useState(-1);
  const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-run if accession passed via URL
  useEffect(() => {
    if (initAccession) handleTranslate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTranslate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setActiveCodon(-1);
    try {
      const body: Record<string, string> = { sequence_type: "dna" };
      if (accession.trim()) {
        body.accession = accession.trim();
        body.sequence = "";
      } else {
        body.sequence = sequence;
      }
      const data = await apiFetch<TranslationResult>("/sequences/translate", {
        method: "POST",
        body: JSON.stringify(body),
      });
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Translation failed");
    } finally {
      setLoading(false);
    }
  };

  const startAnimation = () => {
    if (!result || animating) return;
    setAnimating(true);
    setActiveCodon(0);
    let i = 0;
    const step = () => {
      i++;
      if (i >= result.codons.length) {
        setAnimating(false);
        setActiveCodon(-1);
        return;
      }
      setActiveCodon(i);
      animRef.current = setTimeout(step, 120);
    };
    animRef.current = setTimeout(step, 120);
  };

  const stopAnimation = () => {
    if (animRef.current) clearTimeout(animRef.current);
    setAnimating(false);
    setActiveCodon(-1);
  };

  const handleDownloadFasta = () => {
    if (!result) return;
    const blob = new Blob([result.fasta], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "translation.fasta";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <Zap className="w-5 h-5 text-purple-400" />
          </span>
          DNA → Protein Translator
        </h1>
        <p className="text-muted-foreground">
          Input a DNA or RNA sequence (or GenBank accession) to get the mRNA transcript, codon table,
          and translated protein with animated step-through.
        </p>
      </div>

      {/* Input card */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        <div className="mb-4">
          <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
            GenBank Accession (optional)
          </label>
          <input
            value={accession}
            onChange={(e) => {
              setAccession(e.target.value);
              if (e.target.value) setSequence("");
            }}
            placeholder="e.g. NM_000546 (TP53 mRNA)"
            className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder:text-muted-foreground"
          />
        </div>

        <div className="mb-4">
          <label className="block text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
            Or paste DNA / RNA sequence
          </label>
          <textarea
            value={sequence}
            onChange={(e) => {
              setSequence(e.target.value);
              if (e.target.value) setAccession("");
            }}
            placeholder="ATGGACTACAAAGAC… (plain sequence or FASTA format)"
            rows={5}
            className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder:text-muted-foreground resize-none leading-relaxed"
          />
          <p className="text-xs text-muted-foreground mt-1.5">
            Accepts plain sequence or FASTA format. Valid bases: A, C, G, T, U.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleTranslate}
            disabled={loading || (!sequence.trim() && !accession.trim())}
            className="flex items-center gap-2 px-6 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded-xl font-medium text-sm transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
            {loading ? "Translating…" : "Translate"}
          </button>
          <button
            onClick={() => {
              setSequence(SAMPLE_SEQ);
              setAccession("");
              setResult(null);
            }}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Load sample
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Input length", value: `${result.length_nt} bp` },
              { label: "Protein length", value: `${result.length_aa} aa` },
              { label: "GC content", value: `${result.gc_content}%` },
              { label: "Codons", value: result.codons.length },
            ].map(({ label, value }) => (
              <div key={label} className="bg-card border border-border rounded-xl p-4 text-center">
                <div className="text-2xl font-bold font-mono text-teal-400">{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* mRNA */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2">mRNA Sequence (5′→3′)</h3>
            <SequenceViewer sequence={result.mrna_sequence} type="rna" label="mRNA" />
          </div>

          {/* Protein */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-2">Translated Protein</h3>
            <SequenceViewer sequence={result.protein_sequence} type="protein" label="Protein" />
          </div>

          {/* Codon animation table */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">Codon-by-Codon Breakdown</h3>
              <div className="flex gap-2">
                {!animating ? (
                  <button
                    onClick={startAnimation}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-teal-600/20 hover:bg-teal-600/30 text-teal-300 border border-teal-500/20 rounded-lg transition-colors"
                  >
                    <Play className="w-3 h-3" />
                    Animate
                  </button>
                ) : (
                  <button
                    onClick={stopAnimation}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/20 rounded-lg transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Stop
                  </button>
                )}
                <button
                  onClick={handleDownloadFasta}
                  className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-muted hover:bg-secondary text-muted-foreground hover:text-foreground border border-border rounded-lg transition-colors"
                >
                  <Download className="w-3 h-3" />
                  FASTA
                </button>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 mb-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-green-500/30 border border-green-500/50 inline-block" />
                Start (ATG)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-orange-500/30 border border-orange-500/50 inline-block" />
                Stop codon
              </span>
              {(["A", "T", "G", "C"] as const).map((b) => (
                <span key={b} className={`text-bio-${b.toLowerCase()} font-mono font-bold`}>
                  {b}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-64 overflow-y-auto pr-1">
              {result.codons.map((c: CodonEntry, i: number) => (
                <CodonCell key={i} codon={c} active={i === activeCodon} />
              ))}
            </div>
          </div>
        </div>
      )}

      <GenomicChatbot
        context={
          result
            ? `DNA translation tool — translated ${result.length_nt}bp → ${result.length_aa}aa protein`
            : "DNA to protein translation tool"
        }
        initialMessage="Ask me to explain the genetic code, how translation works, what a stop codon does, or to interpret your translation results!"
      />
    </div>
  );
}

// ----- Fallback skeleton -----
function TranslateFallback() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="skeleton h-9 w-72 mb-2 rounded" />
      <div className="skeleton h-4 w-96 mb-8 rounded" />
      <div className="skeleton h-48 w-full rounded-2xl mb-6" />
    </div>
  );
}

export default function TranslatePage() {
  return (
    <Suspense fallback={<TranslateFallback />}>
      <TranslateContent />
    </Suspense>
  );
}
