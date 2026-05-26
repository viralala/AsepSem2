"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { OrganismBrowser } from "@/components/OrganismBrowser";
import { GenomicChatbot } from "@/components/GenomicChatbot";

function OrganismsContent() {
  // searchParams used here only to read initial tab; OrganismBrowser manages its own state
  const searchParams = useSearchParams();
  const initialOrganism = searchParams.get("organism") || "human";

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Model Organism Browser</h1>
        <p className="text-muted-foreground max-w-2xl">
          Explore reference genome statistics, landmark genes, and sample sequences across the six most
          important model organisms in biomedical research.
        </p>
      </div>
      <OrganismBrowser initialOrganism={initialOrganism} />
      <GenomicChatbot
        context="organism browser — model organisms in biomedical research"
        initialMessage="I can tell you about any model organism, its strengths as a research model, key genes, or how it compares to humans. What would you like to know?"
      />
    </div>
  );
}

function OrganismsFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="skeleton h-9 w-64 mb-2 rounded" />
      <div className="skeleton h-4 w-96 mb-8 rounded" />
      <div className="flex gap-2 mb-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-9 w-24 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton h-64 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function OrganismsPage() {
  return (
    <Suspense fallback={<OrganismsFallback />}>
      <OrganismsContent />
    </Suspense>
  );
}
