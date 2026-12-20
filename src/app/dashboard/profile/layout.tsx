"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/components/providers/auth-provider";

function ProfileShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return <DashboardShell role={user?.role ?? "user"}>{children}</DashboardShell>;
}

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <ProfileShell>{children}</ProfileShell>
    </AuthGuard>
  );
}
