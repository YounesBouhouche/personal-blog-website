import { useQuery, type QueryKey } from "@tanstack/react-query";
import type { ApiResponse } from "@/types";
import { jotaiStore } from "@/store/jotaiStore";
import { accessTokenAtom } from "@/store/atoms/auth.atoms";
import axios, { AxiosError } from "axios";

interface UseQueryFetchConfig<TData> {
  endpoint: string;
  queryKey: QueryKey;
  map?: (data: unknown) => TData;
  enabled?: boolean;
}

type QueryFetchPayload = ApiResponse<unknown> | Record<string, unknown>;

function normalizeAuthToken(token: string | null): string | null {
  if (!token) return null;
  const trimmed = token.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") {
    return null;
  }
  return trimmed;
}

function buildApiUrl(baseUrl: string, endpoint: string): string {
  const normalizedBase = baseUrl.replace(/\/+$/, "");
  const normalizedEndpoint = endpoint.replace(/^\/+/, "");
  return `${normalizedBase}/${normalizedEndpoint}`;
}

function buildHeaders(): Record<string, string> {
  const token = normalizeAuthToken(jotaiStore.get(accessTokenAtom));
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export default function useQueryFetch<TData>({
  endpoint,
  queryKey,
  map,
  enabled = true,
}: UseQueryFetchConfig<TData>) {
  return useQuery<TData>({
    queryKey,
    enabled,
    queryFn: async () => {
      try {
        const baseUrl = (import.meta.env.VITE_API_BASE_URL as string) || "";
        const response = await axios.get<ApiResponse<unknown> & { message?: string }>(
          buildApiUrl(baseUrl, endpoint),
          { headers: buildHeaders() },
        );

        const payload = response.data as QueryFetchPayload;
        const rawData = "data" in payload ? payload.data : payload;

        return map ? map(rawData) : (rawData as TData);
      } catch (error) {
        if (error instanceof AxiosError) {
          const data = error.response?.data as { message?: string } | undefined;
          throw new Error(data?.message || error.message || "Request failed");
        }

        throw error;
      }
    },
  });
}
