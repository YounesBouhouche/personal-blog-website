import { apiRequest } from "@/lib/api";
import { authUserAtom } from "@/store/atoms/auth.atoms";
import { jotaiStore } from "@/store/jotaiStore";
import type { ApiResponse, User } from "@/types";
import {
  useMutation,
  useQueryClient,
  type UseMutateFunction,
} from "@tanstack/react-query";
import { toast } from "sonner";

export interface UpdateProfileData {
  name: string;
  bio?: string | null;
  website?: string | null;
}

export default function useUpdateProfile({
  name,
  bio,
  website,
}: UpdateProfileData): {
  mutate: UseMutateFunction<ApiResponse<User>, Error>;
  isLoading: boolean;
  error: Error | null;
} {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      return apiRequest<User>({
        endpoint: "me",
        method: "PATCH",
        body: {
          name: name.trim(),
          bio: bio?.trim() || null,
          website: website?.trim() || null,
        },
      });
    },
    onSuccess: (response) => {
      queryClient.setQueryData(["profile"], response.data);
      jotaiStore.set(authUserAtom, response.data);
      toast.success("Profile updated");
    },
    onError: (error) => {
      toast.error(error.message || "Unable to update profile");
    },
  });

  return {
    mutate: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
}
