"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AlertCircle, ExternalLink, BookOpen, Dna, MapPin, Microscope, Tag, RefreshCw } from "lucide-react";
import { GeneDetail } from "@/lib/types";
import { getGeneDetail, getGenePublications } from "@/lib/ncbi";
import { ProteinPanel } from "@/components/ProteinPanel";
import { GenomicChatbot } from "@/components/GenomicChatbot";

export default function GeneDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [gene, setGene] = useState<GeneDetail | null>(null);
  const [publications, setPublications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    Promise.all([
      getGeneDetail(id).then(setGene),
      getGenePublications(id, 5).then(p => setPublications(p.articles)),
    ])
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <GeneDetailSkeleton />;

  if (error || !gene) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
        <p className="text-lg text-foreground mb-2">Gene not found</p>
        <p className="text-sm text-muted-foreground">{error || "No data returned for this gene ID."}</p>
        <button onClick={() => window.location.reload()} className="mt-4 flex items-center gap-2 text-sm text-teal-400 hover:text-teal-300 mx-auto transition-colors">
          <RefreshCw className="w-4 h-4" />
          Retry
        </button>
      </div>
    );
  }

  const chatContext = `gene:${gene.symbol} (${gene.organism})`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold font-mono text-teal-400">{gene.symbol}</h1>
              <span className="text-xs bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-full px-2.5 py-1">
                {gene.source}
              </span>
            </div>
            <p className="text-lg text-foreground/80">{gene.name}</p>
          </div>
          <a
            href={`https://www.ncbi.nlm.nih.gov/gene/${gene.gene_id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-teal-400 hover:text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 px-4 py-2 rounded-xl transition-colors self-start"
          >
            <span>View on NCBI</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Microscope className="w-3.5 h-3.5 text-teal-500/60" />
            <span className="italic">{gene.organism}</span>
          </div>
          {gene.location && (
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-teal-500/60" />
              <span>
                {gene.chromosome ? `Chr ${gene.chromosome} · ` : ""}
                {gene.location}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Tag className="w-3.5 h-3.5" />
            <span className="font-mono text-xs">ID: {gene.gene_id}</span>
          </div>
        </div>

        {/* Summary */}
        {gene.summary && (
          <p className="mt-4 text-sm text-foreground/70 leading-relaxed border-t border-border pt-4">
            {gene.summary}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Diseases */}
          {gene.diseases.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" />
                Associated Diseases
              </h2>
              <div className="flex flex-wrap gap-2">
                {gene.diseases.filter(Boolean).map((d, i) => (
                  <span key={i} className="text-sm bg-red-500/10 text-red-300/90 border border-red-500/20 rounded-lg px-3 py-1">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* RefSeq IDs */}
          {gene.refseq_ids.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Dna className="w-4 h-4 text-blue-400" />
                RefSeq Accessions
              </h2>
              <div className="flex flex-wrap gap-2">
                {gene.refseq_ids.map(id => (
                  <a
                    key={id}
                    href={`https://www.ncbi.nlm.nih.gov/nuccore/${id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-xs bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded-md px-2.5 py-1 hover:bg-blue-500/20 transition-colors"
                  >
                    {id}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Publications */}
          {publications.length > 0 && (
            <div className="bg-card border border-border rounded-xl p-5">
              <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-green-400" />
                Recent Publications
              </h2>
              <div className="space-y-3">
                {publications.map((pub: any) => (
                  <a
                    key={pub.pmid}
                    href={pub.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-3 rounded-lg border border-border hover:border-teal-500/30 hover:bg-teal-500/5 transition-all group"
                  >
                    <p className="text-sm text-foreground/80 group-hover:text-foreground transition-colors leading-snug mb-1">
                      {pub.title}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {pub.authors.filter(Boolean).length > 0 && (
                        <span>{pub.authors.join(", ")}</span>
                      )}
                      {pub.journal && <span>· {pub.journal}</span>}
                      {pub.year && <span>· {pub.year}</span>}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column — Protein panel */}
        <div className="space-y-6">
          <ProteinPanel geneId={id} organism="human" />

          {/* Aliases */}
          {gene.aliases.filter(Boolean).length > 0 && (
            <div className="bg-card border border-border rounded-xl p-4">
              <h2 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Aliases</h2>
              <p className="font-mono text-sm text-foreground/70 leading-relaxed">
                {gene.aliases.filter(Boolean).join(" · ")}
              </p>
            </div>
          )}
        </div>
      </div>

      <GenomicChatbot
        context={chatContext}
        initialMessage={`I'm ready to help with ${gene.symbol}! Ask me about its function, how it's linked to diseases, or anything you see on this page.`}
      />
    </div>
  );
}

function GeneDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="flex justify-between">
          <div className="space-y-3">
            <div className="skeleton h-8 w-32" />
            <div className="skeleton h-5 w-64" />
          </div>
          <div className="skeleton h-9 w-28 rounded-xl" />
        </div>
        <div className="flex gap-4 mt-4">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-4 w-32" />
        </div>
        <div className="mt-4 pt-4 border-t border-border space-y-2">
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-5/6" />
          <div className="skeleton h-3.5 w-4/6" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {[1, 2].map(i => (
            <div key={i} className="bg-card border border-border rounded-xl p-5 space-y-2">
              <div className="skeleton h-4 w-32" />
              <div className="skeleton h-8 w-full rounded-lg" />
            </div>
          ))}
        </div>
        <div className="bg-card border border-border rounded-xl p-5 space-y-3">
          <div className="skeleton h-4 w-28" />
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3.5 w-5/6" />
          <div className="skeleton h-48 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
