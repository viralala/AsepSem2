import { ProteinData } from "./types";
import { apiFetch } from "./utils";

export async function getProteinForGene(geneId: string, organism = "human"): Promise<ProteinData> {
  return apiFetch<ProteinData>(`/genes/${geneId}/protein?organism=${organism}`);
}
