"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getJwtToken, getSession, signInEmail, signOut as signOutRequest, signUpEmail } from "@/lib/auth/client";
import { clearStoredToken } from "@/lib/api/client";
import type { AuthUser } from "@/types";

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

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  refresh: () => Promise<AuthUser | null>;
  signIn: (input: SignInInput) => Promise<AuthUser | null>;
  signUp: (input: SignUpInput) => Promise<AuthUser | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const readSession = useCallback(async () => {
    const sessionUser = await getSession();
    if (sessionUser) {
      await getJwtToken();
      return sessionUser;
    }
    clearStoredToken();
    return null;
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const nextUser = await readSession();
      setUser(nextUser);
      return nextUser;
    } finally {
      setLoading(false);
    }
  }, [readSession]);

  useEffect(() => {
    void (async () => {
      await Promise.resolve();
      setLoading(true);
      try {
        setUser(await readSession());
      } finally {
        setLoading(false);
      }
    })();
  }, [readSession]);

  const signIn = useCallback(async (input: SignInInput) => {
    setLoading(true);
    try {
      const nextUser = await signInEmail(input);
      setUser(nextUser);
      return nextUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    setLoading(true);
    try {
      const nextUser = await signUpEmail(input);
      setUser(nextUser);
      return nextUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    try {
      await signOutRequest();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, signIn, signUp, signOut }),
    [user, loading, refresh, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
