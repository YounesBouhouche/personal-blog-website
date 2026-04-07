import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import type { AuthApiResponse, LoginPayload, RegisterPayload, User } from "@/types";

interface AuthPayload {
  token?: string;
  access_token?: string;
  refresh_token?: string;
  user?: User;
}

function resolveAuthPayload(raw: unknown): AuthPayload {
  if (!raw || typeof raw !== "object") {
    return {};
  }
  const response = (raw as AuthApiResponse);
  return {
    token: response.extra.token,
    access_token: response.extra.token,
    refresh_token: response.extra.token,
    user: response.data,
  };
}

export function useAuthMutations() {
  const loginMutation = useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const response = await apiRequest<unknown>({
        endpoint: "auth/login",
        method: "POST",
        withAuth: false,
        body: payload,
      });
      return resolveAuthPayload(response);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const response = await apiRequest<unknown>({
        endpoint: "auth/register",
        method: "POST",
        withAuth: false,
        body: payload,
      });
      return resolveAuthPayload(response);
    },
  });

  return {
    loginMutation,
    registerMutation,
  };
}
