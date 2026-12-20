"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Package,
  Sprout,
  Users,
  Wallet,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getDashboardPath } from "@/lib/auth/redirects";
import type { UserRole } from "@/types";

type DashboardLink = { href: string; label: string; icon: typeof LayoutDashboard };

const linksByRole: Record<UserRole, DashboardLink[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", label: "My orders", icon: Package },
    { href: "/dashboard/user/payments", label: "Payment history", icon: Wallet },
    { href: "/dashboard/user#assistant", label: "Harvest assistant", icon: Sprout },
    { href: "/dashboard/profile", label: "Profile", icon: Users },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/operator/add-batch", label: "Add batch", icon: Sprout },
    { href: "/dashboard/operator/my-batches", label: "My batches", icon: Package },
    { href: "/dashboard/operator#orders", label: "Orders", icon: Wallet },
    { href: "/dashboard/profile", label: "Farm profile", icon: Users },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/crops", label: "Crops", icon: Sprout },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "Batches", icon: Package },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Wallet },
    { href: "/dashboard/profile", label: "Profile", icon: Users },
  ],
};

const roleName: Record<UserRole, string> = {
  user: "Buyer workspace",
  operator: "Farm operator",
  admin: "Admin console",
};

export function DashboardShell({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { error: showError } = useToast();

  const logout = async () => {
    try {
      await signOut();
      router.replace("/");
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not sign out. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-muted/35">
      <header className="border-b border-border/70 bg-background">
        <div className="mx-auto flex min-h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-5">
            <Logo />
            <span className="hidden h-7 border-l border-border sm:block" />
            <div className="hidden min-w-0 sm:block">
              <p className="text-sm font-semibold text-foreground">{roleName[role]}</p>
              <p className="max-w-60 truncate text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {role === "operator" ? (
              <Badge variant="outline" className={user?.isVerified ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-900"}>
                {user?.isVerified ? "Verified" : "Verification pending"}
              </Badge>
            ) : null}
            <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/batches" />}>
              Marketplace
              <ArrowUpRight data-icon="inline-end" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void logout()} aria-label="Sign out">
              <LogOut data-icon="inline-start" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8">
        <nav aria-label="Dashboard" className="flex gap-2 overflow-x-auto lg:block lg:space-y-1">
          {linksByRole[role].map(({ href, label, icon: Icon }) => {
            const overviewPath = getDashboardPath(role);
            const active = href === overviewPath
              ? pathname === overviewPath
              : !href.includes("#") && pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors lg:flex",
                  active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-background hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
