import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function OperatorDashboardLayout({ children }: { children: React.ReactNode }) {
  // Unverified operators must still be able to access /dashboard/operator.
  return (
    <AuthGuard allowedRoles={["operator"]}>
      <DashboardShell role="operator">{children}</DashboardShell>
    </AuthGuard>
  );
}
