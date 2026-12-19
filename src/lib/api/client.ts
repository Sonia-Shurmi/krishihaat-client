import { API_BASE_URL, AUTH_TOKEN_KEY } from "@/lib/config";
import type { ApiError, ApiSuccess } from "@/types";

export class ApiRequestError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.errors = errors;
  }
}

export type ApiClientOptions = RequestInit & {
  auth?: boolean;
  token?: string | null;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const getStoredToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(AUTH_TOKEN_KEY);
};

export const setStoredToken = (token: string): void => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const clearStoredToken = (): void => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
};

const parsePayload = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const getErrorMessage = (payload: unknown, fallback: string): string => {
  if (isRecord(payload) && typeof payload.message === "string" && payload.message.trim()) {
    return payload.message;
  }
  if (typeof payload === "string" && payload.trim()) return payload;
  return fallback;
};

export async function apiClient<T>(path: string, options: ApiClientOptions = {}): Promise<T> {
  const { auth = false, token, headers, body, ...rest } = options;
  const resolvedToken = token ?? (auth ? getStoredToken() : null);

  const requestHeaders = new Headers(headers);
  if (body !== undefined && !(body instanceof FormData) && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (resolvedToken) {
    requestHeaders.set("Authorization", `Bearer ${resolvedToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, {
    ...rest,
    headers: requestHeaders,
    body,
    cache: rest.cache ?? "no-store",
  });

  const payload = await parsePayload(response);

  if (!response.ok) {
    const err = (isRecord(payload) ? (payload as Partial<ApiError>) : null);
    throw new ApiRequestError(
      getErrorMessage(payload, "Request failed. Please try again."),
      response.status,
      err?.errors,
    );
  }

  // Backend returns { success, data, message } for app APIs.
  if (isRecord(payload) && "success" in payload && "data" in payload) {
    return (payload as ApiSuccess<T>).data;
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: ApiClientOptions) => apiClient<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: ApiClientOptions) =>
    apiClient<T>(path, {
      ...options,
      method: "POST",
      body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
    }),
  patch: <T>(path: string, body?: unknown, options?: ApiClientOptions) =>
    apiClient<T>(path, {
      ...options,
      method: "PATCH",
      body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
    }),
  delete: <T>(path: string, options?: ApiClientOptions) => apiClient<T>(path, { ...options, method: "DELETE" }),
};
