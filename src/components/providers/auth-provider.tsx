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
  getAuthGeneration,
  refreshJwtToken,
  getSession,
  signInEmail,
  signOut as signOutRequest,
  signUpEmail,
  AuthRequestError,
  type SignInInput,
  type SignUpInput,
} from "@/lib/auth/client";
import {
  AUTH_SESSION_RECOVERABLE_EVENT,
  AUTH_SESSION_EXPIRED_EVENT,
  DEFAULT_AUTH_RECOVERABLE_MESSAGE,
  DEFAULT_AUTH_EXPIRED_MESSAGE,
} from "@/lib/auth/session-events";
import type { AuthUser, UserRole } from "@/types";

export type SessionStatus =
  | "checking"
  | "authenticated"
  | "unauthenticated"
  | "expired"
  | "error";

export type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  sessionStatus: SessionStatus;
  sessionError: string | null;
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
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>("checking");
  const [sessionError, setSessionError] = useState<string | null>(null);
  const restoredOnce = useRef(false);
  const authOperationRef = useRef(0);
  const logoutInProgressRef = useRef(false);
  const signOutPromiseRef = useRef<Promise<void> | null>(null);

  const restoreSession = useCallback(async () => {
    if (logoutInProgressRef.current) return null;

    const operation = ++authOperationRef.current;
    const generation = getAuthGeneration();
    setLoading(true);
    setError(null);
    setSessionError(null);
    setSessionStatus("checking");

    try {
      const sessionUser = await getSession();
      if (operation !== authOperationRef.current || generation !== getAuthGeneration()) {
        return null;
      }

      if (!sessionUser) {
        clearStoredToken();
        setUser(null);
        setSessionStatus("unauthenticated");
        return null;
      }

      // The session cookie is the source of truth; the stored JWT may be old.
      const token = await refreshJwtToken();
      if (operation !== authOperationRef.current || generation !== getAuthGeneration()) {
        return null;
      }

      if (!token) {
        clearStoredToken();
        setUser(null);
        setError(DEFAULT_AUTH_EXPIRED_MESSAGE);
        setSessionError(DEFAULT_AUTH_EXPIRED_MESSAGE);
        setSessionStatus("expired");
        return null;
      }

      setUser(sessionUser);
      setSessionStatus("authenticated");
      return sessionUser;
    } catch (caught) {
      if (operation !== authOperationRef.current || generation !== getAuthGeneration()) {
        return null;
      }

      const isExpired = caught instanceof AuthRequestError && caught.status === 401;
      const message = isExpired
        ? DEFAULT_AUTH_EXPIRED_MESSAGE
        : readErrorMessage(caught, "Could not restore your session.");
      if (isExpired) {
        clearStoredToken();
        setUser(null);
      }
      setError(message);
      setSessionError(message);
      setSessionStatus(isExpired ? "expired" : "error");
      return null;
    } finally {
      if (operation === authOperationRef.current && generation === getAuthGeneration()) {
        setLoading(false);
        setInitialized(true);
      }
    }
  }, []);

  const refreshToken = useCallback(async () => {
    if (logoutInProgressRef.current) return null;

    const operation = ++authOperationRef.current;
    const generation = getAuthGeneration();

    try {
      const token = await refreshJwtToken();
      if (operation !== authOperationRef.current || generation !== getAuthGeneration()) {
        return null;
      }

      if (!token) {
        clearStoredToken();
        setUser(null);
        setError(DEFAULT_AUTH_EXPIRED_MESSAGE);
        setSessionError(DEFAULT_AUTH_EXPIRED_MESSAGE);
        setSessionStatus("expired");
        return null;
      }

      setError(null);
      setSessionError(null);
      setSessionStatus("authenticated");
      return token;
    } catch (caught) {
      if (operation !== authOperationRef.current || generation !== getAuthGeneration()) {
        return null;
      }

      const isExpired = caught instanceof AuthRequestError && caught.status === 401;
      const message = readErrorMessage(caught, "Could not refresh the access token.");
      if (isExpired) {
        clearStoredToken();
        setUser(null);
      }
      setError(message);
      setSessionError(isExpired ? DEFAULT_AUTH_EXPIRED_MESSAGE : message);
      setSessionStatus(isExpired ? "expired" : "error");
      return null;
    }
  }, []);

  const signIn = useCallback(async (input: SignInInput) => {
    if (logoutInProgressRef.current) {
      throw new AuthRequestError("Sign out is still in progress.", 409);
    }

    const operation = ++authOperationRef.current;
    setLoading(true);
    setError(null);

    try {
      const nextUser = await signInEmail(input);
      if (operation !== authOperationRef.current) return null;
      setUser(nextUser);
      setSessionError(null);
      setSessionStatus(nextUser ? "authenticated" : "unauthenticated");
      setInitialized(true);
      return nextUser;
    } catch (caught) {
      if (operation !== authOperationRef.current) throw caught;
      setUser(null);
      setError(readErrorMessage(caught, "Could not sign in."));
      // Form errors should not be mistaken for session-restore failures.
      setSessionError(null);
      setSessionStatus("unauthenticated");
      throw caught;
    } finally {
      if (operation === authOperationRef.current) setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    if (logoutInProgressRef.current) {
      throw new AuthRequestError("Sign out is still in progress.", 409);
    }

    const operation = ++authOperationRef.current;
    setLoading(true);
    setError(null);

    try {
      const nextUser = await signUpEmail(input);
      if (operation !== authOperationRef.current) return null;
      setUser(nextUser);
      setSessionError(null);
      setSessionStatus(nextUser ? "authenticated" : "unauthenticated");
      setInitialized(true);
      return nextUser;
    } catch (caught) {
      if (operation !== authOperationRef.current) throw caught;
      setUser(null);
      setError(readErrorMessage(caught, "Could not create your account."));
      // Form errors should not be mistaken for session-restore failures.
      setSessionError(null);
      setSessionStatus("unauthenticated");
      throw caught;
    } finally {
      if (operation === authOperationRef.current) setLoading(false);
    }
  }, []);

  const signOut = useCallback(() => {
    if (signOutPromiseRef.current) return signOutPromiseRef.current;

    const operation = ++authOperationRef.current;
    logoutInProgressRef.current = true;
    setLoading(true);
    setError(null);
    setSessionError(null);
    setSessionStatus("checking");

    const signOutOperation = (async () => {
      try {
        await signOutRequest();
        setUser(null);
        clearStoredToken();
        setError(null);
        setSessionError(null);
        setSessionStatus("unauthenticated");
        setInitialized(true);
      } catch (logoutError) {
        let sessionUser: AuthUser | null;
        try {
          sessionUser = await getSession();
        } catch (reconciliationError) {
          if (reconciliationError instanceof AuthRequestError && reconciliationError.status === 401) {
            sessionUser = null;
          } else {
            const message = `Could not confirm sign out or verify your session. ${readErrorMessage(
              reconciliationError,
              "Please retry.",
            )}`;
            setError(message);
            setSessionError(message);
            setSessionStatus("error");
            throw new Error(message);
          }
        }

        if (!sessionUser) {
          clearStoredToken();
          setUser(null);
          setError(null);
          setSessionError(null);
          setSessionStatus("unauthenticated");
          setInitialized(true);
          return;
        }

        setUser(sessionUser);
        try {
          const token = await refreshJwtToken();
          if (!token) {
            throw new Error("The active session did not provide an API access token.");
          }
        } catch (reconciliationError) {
          const message = `Your session is active, but access could not be restored. ${readErrorMessage(
            reconciliationError,
            "Please retry.",
          )}`;
          setError(message);
          setSessionError(message);
          setSessionStatus("error");
          throw new Error(message);
        }

        const message = `Sign out failed; your session is still active. ${readErrorMessage(
          logoutError,
          "Please try again.",
        )}`;
        setError(message);
        setSessionError(null);
        setSessionStatus("authenticated");
        throw new Error(message);
      } finally {
        if (operation === authOperationRef.current) setLoading(false);
      }

    })();

    signOutPromiseRef.current = signOutOperation;
    const clearSignOutState = () => {
      if (signOutPromiseRef.current === signOutOperation) {
        signOutPromiseRef.current = null;
        logoutInProgressRef.current = false;
      }
    };
    void signOutOperation.then(clearSignOutState, clearSignOutState);
    return signOutOperation;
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
      if (logoutInProgressRef.current) return;

      authOperationRef.current += 1;
      const message =
        event instanceof CustomEvent && typeof event.detail === "string"
          ? event.detail
          : DEFAULT_AUTH_EXPIRED_MESSAGE;

      setUser(null);
      setError(message);
      setSessionError(message);
      setSessionStatus("expired");
      setLoading(false);
      setInitialized(true);
      clearStoredToken();
    };

    const handleSessionRecoverable = (event: Event) => {
      if (logoutInProgressRef.current) return;

      authOperationRef.current += 1;
      const message =
        event instanceof CustomEvent && typeof event.detail === "string"
          ? event.detail
          : DEFAULT_AUTH_RECOVERABLE_MESSAGE;

      setError(message);
      setSessionError(message);
      setSessionStatus("error");
      setLoading(false);
      setInitialized(true);
    };

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    window.addEventListener(AUTH_SESSION_RECOVERABLE_EVENT, handleSessionRecoverable);
    return () => {
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
      window.removeEventListener(AUTH_SESSION_RECOVERABLE_EVENT, handleSessionRecoverable);
    };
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
      sessionStatus,
      sessionError,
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
      sessionStatus,
      sessionError,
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
