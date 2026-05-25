"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, AlertCircle, RefreshCw, Dna } from "lucide-react";
import { GeneCard as GeneCardType, Organism, ORGANISM_INFO } from "@/lib/types";
import { GeneCard, GeneCardSkeleton } from "@/components/GeneCard";
import { GenomicChatbot } from "@/components/GenomicChatbot";
import { searchGenes } from "@/lib/ncbi";

// Inner component that safely uses useSearchParams (must be inside Suspense)
function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get("q") || "";
  const initialOrg = (searchParams.get("organism") || "") as Organism | "";

  const [query, setQuery] = useState(initialQ);
  const [organism, setOrganism] = useState<Organism | "">(initialOrg);
  const [results, setResults] = useState<GeneCardType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const doSearch = useCallback(
    async (q: string, org: Organism | "") => {
      if (!q.trim()) return;
      setLoading(true);
      setError(null);
      setSearched(true);
      try {
        const data = await searchGenes(q.trim(), org || undefined, 20);
        setResults(data);
        const params = new URLSearchParams({ q: q.trim() });
        if (org) params.set("organism", org);
        router.replace(`/search?${params}`, { scroll: false });
      } catch (e: any) {
        setError(e.message);
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  // Run search on mount if URL params present
  useEffect(() => {
    if (initialQ) doSearch(initialQ, initialOrg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    doSearch(query, organism);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search bar */}
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Gene name, symbol, or disease keyword…"
              className="w-full pl-11 pr-4 py-3 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <select
                value={organism}
                onChange={(e) => setOrganism(e.target.value as Organism | "")}
                className="pl-9 pr-8 py-3 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 text-foreground appearance-none cursor-pointer"
              >
                <option value="">All organisms</option>
                {(Object.entries(ORGANISM_INFO) as [Organism, (typeof ORGANISM_INFO)[Organism]][]).map(
                  ([key, info]) => (
                    <option key={key} value={key}>
                      {info.emoji} {info.label}
                    </option>
                  )
                )}
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white rounded-xl font-medium text-sm transition-colors"
            >
              {loading ? "Searching…" : "Search"}
            </button>
          </div>
        </div>
      </form>

      {/* Results count */}
      {searched && !loading && (
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">
            {results.length > 0
              ? `${results.length} result${results.length !== 1 ? "s" : ""} for "${initialQ || query}"`
              : error
              ? ""
              : `No results found for "${query}"`}
          </p>
        </div>
      )}

      {/* Loading skeletons */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <GeneCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="flex flex-col items-center py-16 gap-3">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-400" />
          </div>
          <p className="text-sm text-muted-foreground max-w-sm text-center">{error}</p>
          <button
            onClick={() => doSearch(query, organism)}
            className="flex items-center gap-2 text-sm text-teal-400 hover:text-teal-300 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      )}

      {/* Results grid */}
      {!loading && !error && results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {results.map((gene) => (
            <GeneCard key={gene.gene_id} gene={gene} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {searched && !loading && !error && results.length === 0 && (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">🔬</div>
          <p className="text-lg font-medium text-foreground mb-2">No results found</p>
          <p className="text-sm text-muted-foreground">
            Try a different gene name, symbol, or remove the organism filter.
          </p>
        </div>
      )}

      {/* Landing state */}
      {!searched && (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">🧬</div>
          <p className="text-lg font-medium text-foreground mb-2">Search the genome</p>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            Enter a gene name (e.g. BRCA1), disease (e.g. Alzheimer&apos;s), or protein (e.g. p53) to get
            started.
          </p>
        </div>
      )}

      <GenomicChatbot
        context={query ? `gene search: ${query}${organism ? ` in ${organism}` : ""}` : undefined}
        initialMessage="Hello! I'm your genomics assistant. Ask me about any gene, disease, or pathway you see in the search results."
      />
    </div>
  );
}

// Skeleton shown while SearchContent's params are resolving
function SearchFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="skeleton h-12 w-full rounded-xl mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <GeneCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <SearchContent />
    </Suspense>
  );
}
