"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Container } from "@/components/layout/container";
import { useAuth } from "@/components/providers/auth-provider";
import { LoadingState } from "@/components/shared/loading-state";
import { getDashboardPath } from "@/lib/auth/redirects";

/**
 * Redirect-only index route for authenticated users.
 */
function DashboardIndexContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, initialized } = useAuth();
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (!initialized || !user || redirectedRef.current) return;
    const target = getDashboardPath(user.role);
    if (target !== pathname) {
      redirectedRef.current = true;
      router.replace(target);
    }
  }, [initialized, user, pathname, router]);

  return (
    <main>
      <Container className="py-12">
        <LoadingState label="Opening your dashboard..." />
      </Container>
    </main>
  );
}

export default function DashboardIndexPage() {
  return (
    <AuthGuard>
      <DashboardIndexContent />
    </AuthGuard>
  );
}
