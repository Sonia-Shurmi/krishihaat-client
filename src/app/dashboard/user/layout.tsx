import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={["user"]}>
      <DashboardShell role="user">{children}</DashboardShell>
    </AuthGuard>
  );
}
