"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Container } from "@/components/layout/container";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { buildAuthHref, getDashboardPath, getSafeNextPath } from "@/lib/auth/redirects";
import { DEFAULT_AUTH_EXPIRED_MESSAGE } from "@/lib/auth/session-events";
import type { UserRole } from "@/types";

type AuthGuardProps = {
  children: React.ReactNode;
  allowedRoles?: readonly UserRole[];
  /**
   * Optional gate for routes that require verified operators (e.g. add-batch).
   * Keep false on /dashboard/operator so unverified operators can see their dashboard.
   */
  requireVerifiedOperator?: boolean;
};

/**
 * Client-side UX route guard.
 * Express middleware remains the real authentication and authorization boundary.
 */
export function AuthGuard({
  children,
  allowedRoles,
  requireVerifiedOperator = false,
}: AuthGuardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, initialized, sessionStatus, sessionError, refresh } = useAuth();
  const { info, error: showError } = useToast();

  // Tracks whether this mounted guard previously had an authenticated user so
  // a manual logout redirects home instead of bouncing back to /login?next=...
  const hadUserRef = useRef(false);
  const lastRedirectRef = useRef<string | null>(null);
  const notifiedKeyRef = useRef<string | null>(null);

  const isChecking = !initialized || sessionStatus === "checking";
  const isRestoreError = !isChecking && sessionStatus === "error";
  const isExpired = !isChecking && !user && sessionStatus === "expired";
  const isUnauthenticated = !isChecking && !user && !isRestoreError;
  const isWrongRole = Boolean(user && allowedRoles && !allowedRoles.includes(user.role));
  const isUnverifiedBlocked = Boolean(
    user && requireVerifiedOperator && (user.role !== "operator" || !user.isVerified),
  );

  useEffect(() => {
    if (user) {
      hadUserRef.current = true;
      lastRedirectRef.current = null;
      notifiedKeyRef.current = null;
    }
  }, [user]);

  useEffect(() => {
    if (isChecking || isRestoreError) return;

    if (isExpired) {
      const currentUrl =
        typeof window !== "undefined"
          ? `${pathname}${window.location.search}${window.location.hash}`
          : pathname;
      const safeReturnUrl = getSafeNextPath(currentUrl);
      const target = buildAuthHref("/login", safeReturnUrl);

      if (notifiedKeyRef.current !== "expired") {
        notifiedKeyRef.current = "expired";
        showError(sessionError ?? DEFAULT_AUTH_EXPIRED_MESSAGE);
      }

      if (pathname !== "/login" && lastRedirectRef.current !== target) {
        lastRedirectRef.current = target;
        router.replace(target);
      }
      return;
    }

    if (isUnauthenticated) {
      // If the user just logged out from a protected page, send them home.
      if (hadUserRef.current) {
        if (pathname !== "/" && lastRedirectRef.current !== "/") {
          lastRedirectRef.current = "/";
          router.replace("/");
        }
        return;
      }

      const currentUrl =
        typeof window !== "undefined"
          ? `${pathname}${window.location.search}${window.location.hash}`
          : pathname;
      const safeReturnUrl = getSafeNextPath(currentUrl);
      const target = buildAuthHref("/login", safeReturnUrl);

      if (pathname !== "/login" && lastRedirectRef.current !== target) {
        lastRedirectRef.current = target;
        router.replace(target);
      }
      return;
    }

    if (isWrongRole && user) {
      const target = getDashboardPath(user.role);
      const notifyKey = `wrong-role:${pathname}:${target}`;

      if (notifiedKeyRef.current !== notifyKey) {
        notifiedKeyRef.current = notifyKey;
        info("Redirected to your dashboard.");
      }

      if (target !== pathname && lastRedirectRef.current !== target) {
        lastRedirectRef.current = target;
        router.replace(target);
      }
      return;
    }

    if (isUnverifiedBlocked && user) {
      const target = "/dashboard/operator";
      const notifyKey = `unverified:${pathname}`;

      if (notifiedKeyRef.current !== notifyKey) {
        notifiedKeyRef.current = notifyKey;
        info("Admin verification is required before accessing that page.");
      }

      if (target !== pathname && lastRedirectRef.current !== target) {
        lastRedirectRef.current = target;
        router.replace(target);
      }
    }
  }, [
    isChecking,
    isRestoreError,
    isExpired,
    isUnauthenticated,
    isWrongRole,
    isUnverifiedBlocked,
    user,
    pathname,
    router,
    sessionError,
    info,
    showError,
  ]);

  if (isChecking) {
    return (
      <main>
        <Container className="py-12">
          <LoadingState label="Checking your session..." />
        </Container>
      </main>
    );
  }

  if (isRestoreError) {
    return (
      <main>
        <Container className="py-12">
          <ErrorState
            title="Could not verify your session"
            message={sessionError ?? "We could not reach the server to verify your session. Please try again."}
            onRetry={() => void refresh()}
          />
          <div className="mt-4 text-center">
            <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
              Go to login
            </Button>
          </div>
        </Container>
      </main>
    );
  }

  if (isExpired || isUnauthenticated) {
    return (
      <main>
        <Container className="py-12">
          <LoadingState label={isExpired ? "Redirecting to login..." : "Redirecting..."} />
        </Container>
      </main>
    );
  }

  if (isWrongRole || isUnverifiedBlocked) {
    return (
      <main>
        <Container className="py-12">
          <LoadingState label="Redirecting to your dashboard..." />
        </Container>
      </main>
    );
  }

  return <>{children}</>;
}
