import useQueryFetch from "@/hooks/useQueryFetch";
import type { PaginatedResponse, Post } from "@/types";

interface UsePostsParams {
  page?: number;
  search?: string;
  categorySlug?: string;
  tagSlug?: string;
  authorId?: string | number;
}

interface UsePostsOptions {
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

export function usePosts(params: UsePostsParams = {}, options: UsePostsOptions = {}) {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.search) searchParams.set("search", params.search);
  if (params.categorySlug) searchParams.set("category", params.categorySlug);
  if (params.tagSlug) searchParams.set("tag", params.tagSlug);
  if (params.authorId) searchParams.set("author", String(params.authorId));

  const query = searchParams.toString();

  return useQueryFetch<PaginatedResponse<Post>>({
    endpoint: query ? `posts?${query}` : "posts",
    queryKey: ["posts", params],
    map: normalizePostsPayload,
    enabled: options.enabled ?? true,
  });
}
