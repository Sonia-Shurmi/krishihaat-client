import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function AddBatchLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["operator"]} requireVerifiedOperator>
      <DashboardShell role="operator">{children}</DashboardShell>
    </AuthGuard>
  );
}
