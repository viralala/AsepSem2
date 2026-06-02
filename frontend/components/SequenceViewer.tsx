"use client";

import { useState } from "react";
import { Copy, Download, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  sequence: string;
  type?: "dna" | "rna" | "protein";
  label?: string;
  maxCharsVisible?: number;
}

const BASE_COLORS: Record<string, string> = {
  A: "text-bio-a",
  T: "text-bio-t",
  G: "text-bio-g",
  C: "text-bio-c",
  U: "text-bio-u",
};

function colorChar(char: string, type: "dna" | "rna" | "protein"): string {
  if (type === "protein") return "text-foreground/80";
  return BASE_COLORS[char.toUpperCase()] || "text-muted-foreground";
}

export function SequenceViewer({ sequence, type = "dna", label, maxCharsVisible = 300 }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const displaySeq = expanded ? sequence : sequence.slice(0, maxCharsVisible);
  const isTruncated = sequence.length > maxCharsVisible;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sequence);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([`>${label || type.toUpperCase()} sequence\n${sequence}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${label || "sequence"}.fasta`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // group into chunks of 10 for readability
  const chunks: string[][] = [];
  for (let i = 0; i < displaySeq.length; i += 10) {
    chunks.push(displaySeq.slice(i, i + 10).split(""));
  }

  return (
    <div className="bg-navy-900 border border-border rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-navy-800/50">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {type === "dna" || type === "rna" ? (
              Object.entries(BASE_COLORS).map(([base, color]) => (
                <span key={base} className={cn("font-mono text-xs font-bold", color)}>
                  {base}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground font-mono">Protein</span>
            )}
          </div>
          {label && <span className="text-xs text-muted-foreground font-mono">· {label}</span>}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
            title="Copy sequence"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-teal-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleDownload}
            className="p-1.5 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
            title="Download FASTA"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sequence */}
      <div className="p-4 overflow-x-auto">
        <div className="font-mono text-sm leading-relaxed tracking-wider">
          {chunks.map((chunk, ci) => (
            <span key={ci} className="mr-3">
              {chunk.map((char, i) => (
                <span key={i} className={colorChar(char, type)}>
                  {char}
                </span>
              ))}
            </span>
          ))}
          {isTruncated && !expanded && (
            <span className="text-muted-foreground">…</span>
          )}
        </div>
        {isTruncated && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-3 text-xs text-teal-400 hover:text-teal-300 transition-colors"
          >
            {expanded ? "Show less" : `Show full sequence (${sequence.length.toLocaleString()} bp)`}
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="px-4 py-2 border-t border-border bg-navy-800/30 flex gap-4 text-xs text-muted-foreground font-mono">
        <span>{sequence.length.toLocaleString()} {type === "protein" ? "aa" : "bp"}</span>
        {(type === "dna" || type === "rna") && (
          <>
            <span className="text-bio-a">A: {Array.from(sequence).filter((c) => c === "A").length}</span>
            <span className="text-bio-t">T: {Array.from(sequence).filter((c) => c === "T").length}</span>
            <span className="text-bio-g">G: {Array.from(sequence).filter((c) => c === "G").length}</span>
            <span className="text-bio-c">C: {Array.from(sequence).filter((c) => c === "C").length}</span>
          </>
        )}
      </div>
    </div>
  );
}
