import type { UserRole } from "@/types";

const DUMMY_ORIGIN = "http://krishihaat.local";
const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;

/**
 * Maps each role to its official dashboard route.
 */
export function getDashboardPath(role?: UserRole | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/user";
}

/**
 * Allows only safe relative internal paths for post-auth redirects.
 * Rejects external URLs, protocol-relative URLs, backslashes, control
 * characters, and auth-page loops (/login, /register).
 */
export function getSafeNextPath(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\") || CONTROL_CHAR_REGEX.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed, DUMMY_ORIGIN);
    if (parsed.origin !== DUMMY_ORIGIN) return null;
    if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) return null;

    if (
      parsed.pathname === "/login" ||
      parsed.pathname.startsWith("/login/") ||
      parsed.pathname === "/register" ||
      parsed.pathname.startsWith("/register/")
    ) {
      return null;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/**
 * Resolves where to send an authenticated user after login or registration.
 */
export function resolvePostAuthRedirect(
  role: UserRole | null | undefined,
  nextParam?: string | null,
): string {
  return getSafeNextPath(nextParam) ?? getDashboardPath(role);
}

/**
 * Appends a validated `next` query param when linking between /login and /register.
 */
export function buildAuthHref(path: "/login" | "/register", nextParam?: string | null): string {
  const safeNext = getSafeNextPath(nextParam);
  if (!safeNext) return path;
  return `${path}?next=${encodeURIComponent(safeNext)}`;
}
