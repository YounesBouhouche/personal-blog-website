import useQueryFetch from "@/hooks/useQueryFetch";
import type { Category } from "@/types";

function normalizeCategories(payload: unknown): Category[] {
  if (Array.isArray(payload)) return payload as Category[];
  if (payload && typeof payload === "object") {
    const candidate = payload as Record<string, unknown>;
    if (Array.isArray(candidate.data)) return candidate.data as Category[];
  }
  return [];
}

export function useCategories() {
  return useQueryFetch<Category[]>({
    endpoint: "categories",
    queryKey: ["categories"],
    map: normalizeCategories,
  });
}
