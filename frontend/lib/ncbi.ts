import { GeneCard, GeneDetail } from "./types";
import { apiFetch } from "./utils";

export async function searchGenes(query: string, organism?: string, maxResults = 10): Promise<GeneCard[]> {
  const params = new URLSearchParams({ q: query, max_results: String(maxResults) });
  if (organism) params.set("organism", organism);
  return apiFetch<GeneCard[]>(`/genes/search?${params}`);
}

export async function getGeneDetail(geneId: string): Promise<GeneDetail> {
  return apiFetch<GeneDetail>(`/genes/${geneId}`);
}

export async function getGenePublications(geneId: string, max = 5) {
  return apiFetch<{ gene_id: string; symbol: string; articles: any[] }>(`/genes/${geneId}/publications?max_results=${max}`);
}

export async function fetchSequence(accession: string) {
  return apiFetch<{ accession: string; header: string; sequence: string; fasta: string }>(`/sequences/fetch/${accession}`);
}
