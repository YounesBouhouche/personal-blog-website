import useQueryFetch from "@/hooks/useQueryFetch";
import type { Post } from "@/types";

function normalizePost(payload: unknown): Post {
  if (payload && typeof payload === "object") {
    return payload as Post;
  }
  return {
    id: "",
    title: "Untitled",
    slug: "",
  };
}

export function usePost(slug: string) {
  return useQueryFetch<Post>({
    endpoint: `posts/${slug}`,
    queryKey: ["post", slug],
    map: normalizePost,
    enabled: Boolean(slug),
  });
}

export function usePostFromId(id: string) {
  return useQueryFetch<Post>({
    endpoint: `posts/post/${id}`,
    queryKey: ["post", id],
    map: normalizePost,
    enabled: Boolean(id),
  });
}
