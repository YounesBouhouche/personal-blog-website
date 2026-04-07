import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import type { PaginatedResponse, Post } from "@/types";

interface UseSearchPostsParams {
  query: string;
  categoryId?: number | null;
  tags?: string[];
  enabled?: boolean;
}

function normalizePostsPayload(payload: unknown): PaginatedResponse<Post> {
  if (Array.isArray(payload)) {
    return { data: payload as Post[] };
  }

  if (payload && typeof payload === "object") {
    const candidate = payload as Record<string, unknown>;
    if (Array.isArray(candidate.data)) {
      return {
        data: candidate.data as Post[],
        meta: (candidate.meta as PaginatedResponse<Post>["meta"]) || undefined,
        links: (candidate.links as PaginatedResponse<Post>["links"]) || undefined,
        current_page: typeof candidate.current_page === "number" ? candidate.current_page : undefined,
        last_page: typeof candidate.last_page === "number" ? candidate.last_page : undefined,
        per_page: typeof candidate.per_page === "number" ? candidate.per_page : undefined,
        total: typeof candidate.total === "number" ? candidate.total : undefined,
      };
    }
  }

  return { data: [] };
}

export function useSearchPosts({ query, categoryId, tags = [], enabled = true }: UseSearchPostsParams) {
  const normalizedQuery = query.trim();
  const normalizedTags = tags.filter(Boolean);

  return useQuery<PaginatedResponse<Post>>({
    queryKey: ["search-posts", normalizedQuery, categoryId ?? null, normalizedTags],
    enabled,
    queryFn: async () => {
      const response = await apiRequest<unknown>({
        endpoint: "search",
        method: "POST",
        body: {
          query: normalizedQuery,
          category_id: categoryId ?? undefined,
          tags: normalizedTags,
        },
      });

      return normalizePostsPayload(response.data);
    },
  });
}
