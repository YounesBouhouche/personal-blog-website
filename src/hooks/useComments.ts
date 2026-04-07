import useQueryFetch from "@/hooks/useQueryFetch";
import type { Comment } from "@/types";

function normalizeComments(payload: unknown): Comment[] {
  if (Array.isArray(payload)) return payload as Comment[];

  if (payload && typeof payload === "object") {
    const candidate = payload as Record<string, unknown>;
    if (Array.isArray(candidate.data)) {
      return candidate.data as Comment[];
    }
  }

  return [];
}

export function useComments(slug: string) {
  return useQueryFetch<Comment[]>({
    endpoint: `posts/${slug}/comments`,
    queryKey: ["comments", slug],
    map: normalizeComments,
    enabled: Boolean(slug),
  });
}
