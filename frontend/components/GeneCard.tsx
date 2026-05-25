"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, MapPin, Microscope, Tag } from "lucide-react";
import { GeneCard as GeneCardType } from "@/lib/types";

interface Props {
  gene: GeneCardType;
  compact?: boolean;
}

export function GeneCard({ gene, compact = false }: Props) {
  return (
    <Link href={`/gene/${gene.gene_id}`} className="block group">
      <motion.div
        className="glass-card rounded-2xl p-5 cursor-pointer h-full"
        whileHover={{
          y: -5,
          boxShadow:
            "0 20px 48px -8px rgba(45,212,191,0.15), 0 0 0 1px rgba(45,212,191,0.22)",
        }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 360, damping: 26 }}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-teal-400 font-mono font-bold text-lg group-hover:text-teal-300 transition-colors">
                {gene.symbol}
              </span>
              <span className="text-xs bg-teal-500/10 text-teal-400 border border-teal-500/20 rounded-full px-2 py-0.5">
                {gene.source}
              </span>
            </div>
            <p className="text-foreground/80 text-sm mt-0.5 leading-snug">{gene.name}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-white/5 border border-white/8 rounded-lg px-2 py-1 shrink-0 backdrop-blur-sm">
            <Microscope className="w-3 h-3" />
            <span className="italic">{gene.organism.split(" ").slice(0, 2).join(" ")}</span>
          </div>
        </div>

        {/* Location */}
        {gene.location && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-3">
            <MapPin className="w-3 h-3 text-teal-500/60" />
            <span>
              Chr {gene.chromosome ? `${gene.chromosome} · ` : ""}
              {gene.location}
            </span>
          </div>
        )}

        {/* Summary */}
        {gene.summary && !compact && (
          <p className="text-sm text-foreground/70 leading-relaxed mb-3 line-clamp-3">
            {gene.summary}
          </p>
        )}

        {/* Diseases */}
        {gene.diseases.length > 0 && (
          <div className="mb-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
              <AlertCircle className="w-3 h-3 text-red-400/70" />
              <span>Associated diseases</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {gene.diseases.slice(0, 3).map((d, i) => (
                <span
                  key={i}
                  className="text-xs bg-red-500/10 text-red-300/80 border border-red-500/20 rounded-full px-2 py-0.5"
                >
                  {d}
                </span>
              ))}
              {gene.diseases.length > 3 && (
                <span className="text-xs text-muted-foreground">
                  +{gene.diseases.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Aliases */}
        {gene.aliases.filter(Boolean).length > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Tag className="w-3 h-3" />
            <span className="font-mono">
              {gene.aliases
                .filter(Boolean)
                .slice(0, 4)
                .join(", ")}
            </span>
          </div>
        )}

        <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between">
          <span className="text-xs text-muted-foreground font-mono">ID: {gene.gene_id}</span>
          <span className="text-xs text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            View details →
          </span>
        </div>
      </motion.div>
    </Link>
  );
}

export function GeneCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-2 flex-1">
          <div className="skeleton h-5 w-24" />
          <div className="skeleton h-3.5 w-48" />
        </div>
        <div className="skeleton h-6 w-20 rounded-lg" />
      </div>
      <div className="skeleton h-3 w-32 mb-3" />
      <div className="space-y-1.5 mb-3">
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
        <div className="skeleton h-3 w-4/6" />
      </div>
      <div className="flex gap-1.5">
        <div className="skeleton h-5 w-20 rounded-full" />
        <div className="skeleton h-5 w-24 rounded-full" />
      </div>
    </div>
  );
}
