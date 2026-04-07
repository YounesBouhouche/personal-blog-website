import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

type PostToggleKind = "like" | "save";

interface PostToggleData {
  is_liked?: boolean;
  is_saved?: boolean;
  likes_count?: number;
}

interface UsePostToggleParams {
  postId?: string | number;
  toggle: PostToggleKind;
  initialActive?: boolean;
  initialLikesCount?: number;
}

interface ToggleSnapshot {
  previousActive: boolean;
  previousLikesCount: number | undefined;
}

export function usePostToggle({
  postId,
  toggle,
  initialActive = false,
  initialLikesCount,
}: UsePostToggleParams) {
  const [isActive, setIsActive] = useState(Boolean(initialActive));
  const [likesCount, setLikesCount] = useState<number | undefined>(initialLikesCount);

  useEffect(() => {
    setIsActive(Boolean(initialActive));
  }, [initialActive, postId, toggle]);

  useEffect(() => {
    setLikesCount(initialLikesCount);
  }, [initialLikesCount, postId, toggle]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (postId === undefined || postId === null || postId === "") {
        throw new Error("Post id is required");
      }

      const response = await apiRequest<PostToggleData>({
        endpoint: `posts/${postId}/${toggle}`,
        method: "POST",
      });

      return response.data;
    },
    onMutate: () => {
      const snapshot: ToggleSnapshot = {
        previousActive: isActive,
        previousLikesCount: likesCount,
      };

      const nextActive = !isActive;
      setIsActive(nextActive);

      if (toggle === "like" && typeof likesCount === "number") {
        setLikesCount((prev) => {
          if (typeof prev !== "number") return prev;
          return nextActive ? prev + 1 : Math.max(0, prev - 1);
        });
      }

      return snapshot;
    },
    onError: (_error, _variables, context) => {
      if (!context) return;
      setIsActive(context.previousActive);
      if (toggle === "like") {
        setLikesCount(context.previousLikesCount);
      }
    },
    onSuccess: (data) => {
      if (toggle === "like") {
        if (typeof data.is_liked === "boolean") {
          setIsActive(data.is_liked);
        }
        if (typeof data.likes_count === "number") {
          setLikesCount(data.likes_count);
        }
      }

      if (toggle === "save" && typeof data.is_saved === "boolean") {
        setIsActive(data.is_saved);
      }
    },
  });

  const trigger = () => {
    mutation.mutate();
  };

  return {
    isActive,
    likesCount,
    trigger,
    isPending: mutation.isPending,
    error: mutation.error,
  };
}
