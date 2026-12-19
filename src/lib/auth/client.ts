import { API_BASE_URL } from "@/lib/config";
import { clearStoredToken, setStoredToken } from "@/lib/api/client";
import type { AuthUser, UserRole } from "@/types";

/**
 * BetterAuth types. The `token` returned by sign-in/sign-up is a BetterAuth
 * session token. It is NOT the JWT used by `Authorization: Bearer <token>`.
 */
export type BetterAuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
  role?: unknown;
  isVerified?: unknown;
  phone?: unknown;
  district?: unknown;
  address?: unknown;
  farmName?: unknown;
};

export type BetterAuthSession = {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
};

export type AuthSessionResponse = {
  session: BetterAuthSession | null;
  user: BetterAuthUser | null;
};

export type SignInInput = {
  email: string;
  password: string;
  callbackURL?: string;
  rememberMe?: boolean;
};

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
  accountType?: "user" | "operator";
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  image?: string;
  callbackURL?: string;
  rememberMe?: boolean;
};

export type SignInEmailResponse = {
  redirect: boolean;
  token: string;
  url?: string;
  user: BetterAuthUser;
};

export type SignUpEmailResponse = {
  token: string | null;
  user: BetterAuthUser;
};

export type JwtTokenResponse = {
  token: string;
};

export type SignOutInput = {
  callbackURL?: string;
  disableRedirect?: boolean;
  state?: string;
};

export type SignOutResponse = {
  success: boolean;
  url?: string;
  redirect?: boolean;
};

export class AuthRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthRequestError";
    this.status = status;
  }
}

const asString = (value: unknown): string => (typeof value === "string" ? value : "");
const asOptionalString = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value : undefined;
const asRole = (value: unknown): UserRole =>
  value === "admin" || value === "operator" ? value : "user";

export const mapAuthUser = (raw: Record<string, unknown>): AuthUser => ({
  id: asString(raw.id || raw._id),
  name: asString(raw.name),
  email: asString(raw.email),
  image: asOptionalString(raw.image) ?? null,
  role: asRole(raw.role),
  phone: asOptionalString(raw.phone),
  district: asOptionalString(raw.district),
  address: asOptionalString(raw.address),
  farmName: asOptionalString(raw.farmName),
  isVerified: raw.isVerified === true,
  createdAt: asOptionalString(raw.createdAt) ?? null,
});

const parsePayload = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const getErrorMessage = (payload: unknown, fallback: string): string => {
  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof payload.message === "string" &&
    payload.message.trim()
  ) {
    return payload.message;
  }
  return fallback;
};

const authFetch = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    // BetterAuth uses an HTTP-only cookie for the real session.
    credentials: "include",
    cache: "no-store",
  });

  const payload = await parsePayload(response);
  if (!response.ok) {
    throw new AuthRequestError(
      getErrorMessage(payload, "Authentication request failed."),
      response.status,
    );
  }

  return payload as T;
};

/**
 * Restores the authenticated user from the BetterAuth session cookie.
 * A `null` response means "no session", not an error.
 */
export async function getSession(): Promise<AuthUser | null> {
  const payload = await authFetch<AuthSessionResponse | null>("/api/auth/get-session", {
    method: "GET",
  });
  if (!payload?.user) return null;
  return mapAuthUser(payload.user);
}

/**
 * Forces a new JWT from the BetterAuth session cookie and stores it locally.
 * This is the only client function that should issue the API access token.
 */
export async function refreshJwtToken(): Promise<string | null> {
  try {
    const payload = await authFetch<JwtTokenResponse>("/api/auth/token", { method: "GET" });
    if (!payload || typeof payload.token !== "string" || !payload.token) {
      clearStoredToken();
      return null;
    }
    setStoredToken(payload.token);
    return payload.token;
  } catch {
    clearStoredToken();
    return null;
  }
}

/**
 * Backward-compatible alias. It always requests a fresh JWT so callers cannot
 * accidentally reuse an expired token from localStorage.
 */
export async function getJwtToken(): Promise<string | null> {
  return refreshJwtToken();
}

export async function signInEmail(input: SignInInput): Promise<AuthUser | null> {
  // The response's `token` is a BetterAuth session token, so we deliberately ignore it.
  await authFetch<SignInEmailResponse>("/api/auth/sign-in/email", {
    method: "POST",
    body: JSON.stringify(input),
  });

  const jwt = await refreshJwtToken();
  if (!jwt) {
    throw new AuthRequestError(
      "Signed in, but the access token could not be created. Please try again.",
      401,
    );
  }

  return getSession();
}

export async function signUpEmail(input: SignUpInput): Promise<AuthUser | null> {
  if (input.accountType === "operator" && !input.farmName?.trim()) {
    throw new AuthRequestError("Farm name is required for operator accounts.", 400);
  }

  await authFetch<SignUpEmailResponse>("/api/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify(input),
  });

  const jwt = await refreshJwtToken();
  if (!jwt) {
    throw new AuthRequestError(
      "Account created, but the access token could not be created. Please try again.",
      401,
    );
  }

  return getSession();
}

export async function signOut(input: SignOutInput = {}): Promise<void> {
  try {
    await authFetch<SignOutResponse>("/api/auth/sign-out", {
      method: "POST",
      body: JSON.stringify(input),
    });
  } finally {
    clearStoredToken();
  }
}
