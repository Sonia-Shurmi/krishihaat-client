import { apiClient, ApiRequestError, type ApiClientOptions } from "@/lib/api/client";
import { refreshJwtToken } from "@/lib/auth/client";
import { notifyAuthSessionExpired } from "@/lib/auth/session-events";

type ProtectedApiOptions = Omit<ApiClientOptions, "auth" | "token">;

const serializeBody = (body: unknown): BodyInit | undefined => {
  if (body === undefined || body instanceof FormData) return body;
  return JSON.stringify(body);
};

/**
 * Sends an authenticated request. If the JWT has expired, the backend returns
 * 401. We then request one fresh JWT from the BetterAuth session cookie and
 * retry the original request exactly once.
 */
async function protectedRequest<T>(
  path: string,
  method: string,
  body?: unknown,
  options: ProtectedApiOptions = {},
): Promise<T> {
  const send = (token?: string | null) =>
    apiClient<T>(path, {
      ...options,
      method,
      body: serializeBody(body),
      auth: true,
      ...(token ? { token } : {}),
    });

  try {
    return await send();
  } catch (error) {
    if (!(error instanceof ApiRequestError) || error.status !== 401) {
      throw error;
    }
    if (options.signal?.aborted) {
      throw error;
    }

    const freshToken = await refreshJwtToken();
    if (!freshToken) {
      notifyAuthSessionExpired();
      throw error;
    }

    return send(freshToken);
  }
}

export const protectedApi = {
  get: <T>(path: string, options?: ProtectedApiOptions) =>
    protectedRequest<T>(path, "GET", undefined, options),

  post: <T>(path: string, body?: unknown, options?: ProtectedApiOptions) =>
    protectedRequest<T>(path, "POST", body, options),

  patch: <T>(path: string, body?: unknown, options?: ProtectedApiOptions) =>
    protectedRequest<T>(path, "PATCH", body, options),

  delete: <T>(path: string, options?: ProtectedApiOptions) =>
    protectedRequest<T>(path, "DELETE", undefined, options),
};
