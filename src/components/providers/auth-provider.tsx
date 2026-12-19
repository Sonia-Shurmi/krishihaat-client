"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { clearStoredToken } from "@/lib/api/client";
import {
  refreshJwtToken,
  getSession,
  signInEmail,
  signOut as signOutRequest,
  signUpEmail,
  type SignInInput,
  type SignUpInput,
} from "@/lib/auth/client";
import {
  AUTH_SESSION_EXPIRED_EVENT,
  DEFAULT_AUTH_EXPIRED_MESSAGE,
} from "@/lib/auth/session-events";
import type { AuthUser, UserRole } from "@/types";

export type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  refresh: () => Promise<AuthUser | null>;
  refreshToken: () => Promise<string | null>;
  signIn: (input: SignInInput) => Promise<AuthUser | null>;
  signUp: (input: SignUpInput) => Promise<AuthUser | null>;
  signOut: () => Promise<void>;

  // UI helpers only. The backend middleware remains the real authorization layer.
  isAuthenticated: boolean;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  isBuyer: boolean;
  isOperator: boolean;
  isVerifiedOperator: boolean;
  isAdmin: boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const readErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message.trim() ? error.message : fallback;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const restoredOnce = useRef(false);

  const restoreSession = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const sessionUser = await getSession();
      if (!sessionUser) {
        clearStoredToken();
        setUser(null);
        return null;
      }

      // The session cookie is the source of truth; the stored JWT may be old.
      const token = await refreshJwtToken();
      if (!token) {
        setError("Could not refresh the access token. Please try again.");
      }

      setUser(sessionUser);
      return sessionUser;
    } catch (caught) {
      clearStoredToken();
      setUser(null);
      setError(readErrorMessage(caught, "Could not restore your session."));
      return null;
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  }, []);

  const refreshToken = useCallback(async () => {
    const token = await refreshJwtToken();
    if (!token) {
      clearStoredToken();
      setUser(null);
      setError(DEFAULT_AUTH_EXPIRED_MESSAGE);
      return null;
    }

    setError(null);
    return token;
  }, []);

  const signIn = useCallback(async (input: SignInInput) => {
    setLoading(true);
    setError(null);

    try {
      const nextUser = await signInEmail(input);
      setUser(nextUser);
      setInitialized(true);
      return nextUser;
    } catch (caught) {
      setUser(null);
      setError(readErrorMessage(caught, "Could not sign in."));
      throw caught;
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    setLoading(true);
    setError(null);

    try {
      const nextUser = await signUpEmail(input);
      setUser(nextUser);
      setInitialized(true);
      return nextUser;
    } catch (caught) {
      setUser(null);
      setError(readErrorMessage(caught, "Could not create your account."));
      throw caught;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await signOutRequest();
    } catch (caught) {
      setError(readErrorMessage(caught, "Could not sign out cleanly."));
      throw caught;
    } finally {
      setUser(null);
      clearStoredToken();
      setLoading(false);
    }
  }, []);

  const hasRole = useCallback(
    (role: UserRole | UserRole[]) => {
      if (!user) return false;
      const roles = Array.isArray(role) ? role : [role];
      return roles.includes(user.role);
    },
    [user],
  );

  const isAuthenticated = user !== null;
  const isBuyer = hasRole("user");
  const isOperator = hasRole("operator");
  const isVerifiedOperator = isOperator && user?.isVerified === true;
  const isAdmin = hasRole("admin");

  useEffect(() => {
    const handleSessionExpired = (event: Event) => {
      const message =
        event instanceof CustomEvent && typeof event.detail === "string"
          ? event.detail
          : DEFAULT_AUTH_EXPIRED_MESSAGE;

      setUser(null);
      setError(message);
      clearStoredToken();
    };

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, []);

  useEffect(() => {
    if (restoredOnce.current) return;
    restoredOnce.current = true;
    void restoreSession();
  }, [restoreSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      initialized,
      error,
      refresh: restoreSession,
      refreshToken,
      signIn,
      signUp,
      signOut,
      isAuthenticated,
      hasRole,
      isBuyer,
      isOperator,
      isVerifiedOperator,
      isAdmin,
    }),
    [
      user,
      loading,
      initialized,
      error,
      restoreSession,
      refreshToken,
      signIn,
      signUp,
      signOut,
      isAuthenticated,
      hasRole,
      isBuyer,
      isOperator,
      isVerifiedOperator,
      isAdmin,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
