import {
  apiClient,
  ApiRequestError,
  getStoredToken,
  type ApiClientOptions,
} from "@/lib/api/client";
import { getAuthGeneration, refreshJwtToken } from "@/lib/auth/client";
import {
  DEFAULT_AUTH_RECOVERABLE_MESSAGE,
  notifyAuthSessionExpired,
  notifyAuthSessionRecoverable,
} from "@/lib/auth/session-events";

type ProtectedApiOptions = Omit<ApiClientOptions, "auth" | "token">;
type ProtectedRefreshFlight = {
  generation: number;
  promise: Promise<string | null>;
  expiryNotified: boolean;
  recoverableNotified: boolean;
};

let protectedRefreshFlight: ProtectedRefreshFlight | null = null;

const getProtectedRefreshFlight = (generation: number): ProtectedRefreshFlight => {
  if (protectedRefreshFlight?.generation === generation) return protectedRefreshFlight;

  const flight: ProtectedRefreshFlight = {
    generation,
    promise: refreshJwtToken(),
    expiryNotified: false,
    recoverableNotified: false,
  };
  protectedRefreshFlight = flight;

  const clearFlight = (): void => {
    if (protectedRefreshFlight === flight) protectedRefreshFlight = null;
  };
  void flight.promise.then(clearFlight, clearFlight);

  return flight;
};

const notifyRecoverableOnce = (flight: ProtectedRefreshFlight, message: string): void => {
  if (flight.recoverableNotified) return;
  flight.recoverableNotified = true;
  notifyAuthSessionRecoverable(message);
};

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
  const generation = getAuthGeneration();
  const originalToken = getStoredToken();
  const send = (token: string) =>
    apiClient<T>(path, {
      ...options,
      method,
      body: serializeBody(body),
      auth: true,
      token,
    });

  try {
    const result = await send(originalToken ?? "");
    if (generation !== getAuthGeneration()) {
      throw new Error("Authentication changed while the request was in progress.");
    }
    return result;
  } catch (error) {
    if (generation !== getAuthGeneration()) throw error;
    if (!(error instanceof ApiRequestError) || error.status !== 401) {
      throw error;
    }
    if (options.signal?.aborted) {
      throw error;
    }

    const storedToken = getStoredToken();
    let flight: ProtectedRefreshFlight | null = null;
    let retryToken: string;

    if (storedToken && storedToken !== originalToken) {
      retryToken = storedToken;
    } else {
      flight = getProtectedRefreshFlight(generation);
      let freshToken: string | null;
      try {
        freshToken = await flight.promise;
      } catch (refreshError) {
        if (options.signal?.aborted || generation !== getAuthGeneration()) {
          throw refreshError;
        }
        const message =
          refreshError instanceof Error && refreshError.message.trim()
            ? refreshError.message
            : DEFAULT_AUTH_RECOVERABLE_MESSAGE;
        notifyRecoverableOnce(flight, message);
        throw refreshError;
      }

      if (options.signal?.aborted || generation !== getAuthGeneration()) {
        throw error;
      }

      if (!freshToken) {
        if (!flight.expiryNotified) {
          flight.expiryNotified = true;
          notifyAuthSessionExpired();
        }
        throw error;
      }

      retryToken = freshToken;
    }

    if (options.signal?.aborted || generation !== getAuthGeneration()) {
      throw error;
    }

    try {
      const result = await send(retryToken);
      if (generation !== getAuthGeneration()) {
        throw new Error("Authentication changed while the request was in progress.");
      }
      return result;
    } catch (retryError) {
      if (
        !options.signal?.aborted &&
        generation === getAuthGeneration() &&
        retryError instanceof ApiRequestError &&
        retryError.status === 401
      ) {
        const message = "The refreshed access token was not accepted. Please try again.";
        if (flight) notifyRecoverableOnce(flight, message);
        else notifyAuthSessionRecoverable(message);
      }
      throw retryError;
    }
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
