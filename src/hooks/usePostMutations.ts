import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import type { Comment, Post, PostEditorPayload } from "@/types";

export function usePostMutations(slug?: string) {
  const queryClient = useQueryClient();

  const createCommentMutation = useMutation({
    mutationFn: async (body: string) => {
      if (!slug) throw new Error("Post slug is required");
      const response = await apiRequest<Comment>({
        endpoint: `posts/${slug}/comments`,
        method: "POST",
        body: { body },
      });
      return response.data;
    },
    onSuccess: () => {
      if (!slug) return;
      void queryClient.invalidateQueries({ queryKey: ["comments", slug] });
    },
  });

  const reactMutation = useMutation({
    mutationFn: async () => {
      if (!slug) throw new Error("Post slug is required");
      return apiRequest<unknown>({
        endpoint: `posts/${slug}/like`,
        method: "POST",
      });
    },
    onSuccess: () => {
      if (!slug) return;
      void queryClient.invalidateQueries({ queryKey: ["post", slug] });
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (payload: PostEditorPayload) => {
      const response = await apiRequest<Post>({
        endpoint: "posts",
        method: "POST",
        body: payload,
      });
      return response.data;
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: PostEditorPayload }) => {
      const response = await apiRequest<Post>({
        endpoint: `posts/${id}`,
        method: "PATCH",
        body: payload,
      });
      return response.data;
    },
  });

  return {
    createCommentMutation,
    reactMutation,
    createPostMutation,
    updatePostMutation,
  };
}
