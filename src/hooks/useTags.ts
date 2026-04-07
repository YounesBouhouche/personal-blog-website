import useQueryFetch from "@/hooks/useQueryFetch";
import type { Tag } from "@/types";

function normalizeTags(payload: unknown): Tag[] {
  if (Array.isArray(payload)) return payload as Tag[];
  if (payload && typeof payload === "object") {
    const candidate = payload as Record<string, unknown>;
    if (Array.isArray(candidate.data)) return candidate.data as Tag[];
  }
  return [];
}

export function useTags() {
  return useQueryFetch<Tag[]>({
    endpoint: "tags",
    queryKey: ["tags"],
    map: normalizeTags,
  });
}
