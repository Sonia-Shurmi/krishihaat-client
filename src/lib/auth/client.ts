import { API_BASE_URL } from "@/lib/config";
import { clearStoredToken, getStoredToken, setStoredToken } from "@/lib/api/client";
import type { AuthUser, UserRole } from "@/types";

type AuthSessionResponse = {
  session?: unknown;
  user?: Record<string, unknown> | null;
};

type SignInInput = { email: string; password: string };
type SignUpInput = {
  name: string;
  email: string;
  password: string;
  accountType?: "user" | "operator";
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
};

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

const authFetch = async (path: string, init: RequestInit = {}) => {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });
  const text = await res.text();
  const payload = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message =
      payload && typeof payload === "object" && typeof payload.message === "string"
        ? payload.message
        : "Authentication request failed.";
    throw new Error(message);
  }
  return payload;
};

export async function getSession(): Promise<AuthUser | null> {
  try {
    const payload = (await authFetch("/api/auth/get-session", { method: "GET" })) as AuthSessionResponse;
    if (!payload?.user) return null;
    return mapAuthUser(payload.user);
  } catch {
    return null;
  }
}

export async function getJwtToken(): Promise<string | null> {
  const existing = getStoredToken();
  if (existing) return existing;
  try {
    const payload = await authFetch("/api/auth/token", { method: "GET" });
    const token =
      payload && typeof payload === "object" && typeof payload.token === "string"
        ? payload.token
        : null;
    if (token) setStoredToken(token);
    return token;
  } catch {
    return null;
  }
}

export async function signInEmail(input: SignInInput): Promise<AuthUser | null> {
  await authFetch("/api/auth/sign-in/email", {
    method: "POST",
    body: JSON.stringify(input),
  });
  const token = await getJwtToken();
  if (!token) {
    // fallback: still allow session-based state; token may be fetched later
    clearStoredToken();
  }
  return getSession();
}

export async function signUpEmail(input: SignUpInput): Promise<AuthUser | null> {
  await authFetch("/api/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify(input),
  });
  await getJwtToken();
  return getSession();
}

export async function signOut(): Promise<void> {
  try {
    await authFetch("/api/auth/sign-out", { method: "POST", body: JSON.stringify({}) });
  } finally {
    clearStoredToken();
  }
}
