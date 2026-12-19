import { clearStoredToken } from "@/lib/api/client";

export const AUTH_SESSION_EXPIRED_EVENT = "kh:auth-session-expired";

export const DEFAULT_AUTH_EXPIRED_MESSAGE =
  "Your session has expired. Please sign in again.";

/**
 * Clears the local JWT and tells AuthProvider to clear its React state.
 * This is used when a protected request cannot refresh its token.
 */
export function notifyAuthSessionExpired(
  message: string = DEFAULT_AUTH_EXPIRED_MESSAGE,
): void {
  clearStoredToken();

  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<string>(AUTH_SESSION_EXPIRED_EVENT, { detail: message }),
  );
}
