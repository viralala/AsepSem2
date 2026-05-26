"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Layers, MapPin, Zap, Loader2, AlertCircle } from "lucide-react";
import { ProteinData } from "@/lib/types";
import { getProteinForGene } from "@/lib/uniprot";

interface Props {
  geneId: string;
  organism?: string;
}

export function ProteinPanel({ geneId, organism = "human" }: Props) {
  const [protein, setProtein] = useState<ProteinData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getProteinForGene(geneId, organism)
      .then(setProtein)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [geneId, organism]);

  if (loading) return <ProteinPanelSkeleton />;
  if (error) return (
    <div className="glass-card rounded-xl p-5 flex items-center gap-3 text-muted-foreground">
      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
      <p className="text-sm">Protein data unavailable: {error}</p>
    </div>
  );
  if (!protein) return null;

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-foreground">{protein.name || "Unknown protein"}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-xs text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded">
              {protein.accession}
            </span>
            {protein.length && (
              <span className="text-xs text-muted-foreground">{protein.length} aa</span>
            )}
          </div>
        </div>
        {protein.alphafold_url && (
          <a
            href={protein.alphafold_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-teal-400 hover:text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 px-3 py-1.5 rounded-lg transition-colors"
          >
            <span>AlphaFold 3D</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      <div className="p-5 space-y-4">
        {/* Function */}
        {protein.function && (
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
              <Zap className="w-3.5 h-3.5 text-yellow-400" />
              <span>FUNCTION</span>
            </div>
            <p className="text-sm text-foreground/80 leading-relaxed">{protein.function}</p>
          </div>
        )}

        {/* Domains */}
        {protein.domains.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>DOMAINS</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {protein.domains.map((d, i) => (
                <span key={i} className="text-xs bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded-full px-2.5 py-0.5">
                  {d}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Subcellular location */}
        {protein.subcellular_locations.length > 0 && (
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
              <MapPin className="w-3.5 h-3.5 text-green-400" />
              <span>SUBCELLULAR LOCATION</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {protein.subcellular_locations.map((loc, i) => (
                <span key={i} className="text-xs bg-green-500/10 text-green-300 border border-green-500/20 rounded-full px-2.5 py-0.5">
                  {loc}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* AlphaFold 3D structure viewer */}
        {protein.accession && (
          <div>
            <div className="text-xs font-medium text-muted-foreground mb-2">3D STRUCTURE (AlphaFold)</div>
            <div className="bg-navy-900 rounded-lg border border-border overflow-hidden" style={{ height: "340px" }}>
              <iframe
                src={`https://www.ebi.ac.uk/pdbe/molstar/alphafold/?afdb=${protein.accession}&hide-controls-icon=1&hide-expand-icon=1&subscribe-events=0`}
                className="w-full h-full border-0"
                title={`AlphaFold 3D structure for ${protein.accession}`}
                allow="fullscreen"
                loading="lazy"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              Interactive 3D structure predicted by AlphaFold (DeepMind / EMBL-EBI). Drag to rotate, scroll to zoom.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ProteinPanelSkeleton() {
  return (
    <div className="glass-card rounded-xl p-5 space-y-4">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="skeleton h-5 w-48" />
          <div className="skeleton h-4 w-24" />
        </div>
        <div className="skeleton h-7 w-24 rounded-lg" />
      </div>
      <div className="space-y-1.5">
        <div className="skeleton h-3.5 w-full" />
        <div className="skeleton h-3.5 w-5/6" />
        <div className="skeleton h-3.5 w-3/4" />
      </div>
      <div className="flex gap-1.5">
        <div className="skeleton h-5 w-16 rounded-full" />
        <div className="skeleton h-5 w-20 rounded-full" />
        <div className="skeleton h-5 w-14 rounded-full" />
      </div>
    </div>
  );
}
