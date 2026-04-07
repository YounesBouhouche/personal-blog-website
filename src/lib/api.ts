import { jotaiStore } from "@/store/jotaiStore";
import { accessTokenAtom } from "@/store/atoms/auth.atoms";
import type { ApiErrorResponse, ApiResponse } from "@/types";
import axios, { AxiosError, type AxiosRequestConfig } from "axios";

interface ApiRequestConfig extends Omit<AxiosRequestConfig, "url" | "data" | "baseURL"> {
  endpoint: string;
  body?: unknown;
  withAuth?: boolean;
}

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

export async function apiRequest<T>({ endpoint, body, headers, withAuth = true, ...rest }: ApiRequestConfig): Promise<ApiResponse<T>> {
  const baseUrl = (import.meta.env.VITE_API_BASE_URL as string) || "";
  const token = normalizeAuthToken(jotaiStore.get(accessTokenAtom));
  const hasJsonBody = body !== undefined && body !== null && !(body instanceof FormData);

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(headers as Record<string, string>),
  };

  if (hasJsonBody && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (withAuth && token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await axios.request<ApiResponse<T>>({
      ...rest,
      url: buildApiUrl(baseUrl, endpoint),
      headers: requestHeaders,
      data: hasJsonBody ? body : ((body as FormData | undefined) ?? undefined),
    });

    const result = response.data;
    if (Object.prototype.hasOwnProperty.call(result, "success") && !result.success) {
      throw new Error(result.message || "Request failed");
    }

    return result;
  } catch (error) {
    if (error instanceof AxiosError) {
      const data = error.response?.data as ApiErrorResponse | undefined;
      throw new Error(data?.message || error.message || "Request failed");
    }

    throw error;
  }
}
