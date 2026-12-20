"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, ShoppingBasket, UserRound, Wheat, X } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Logo } from "@/components/layout/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { getDashboardPath } from "@/lib/auth/redirects";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/utils/format";
import type { UserRole } from "@/types";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvests" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About" },
];

const roleLabel: Record<UserRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

const roleBadgeClass: Record<UserRole, string> = {
  user: "border-primary/20 bg-primary/10 text-primary",
  operator: "border-amber-200 bg-amber-100 text-amber-900",
  admin: "border-stone-300 bg-stone-200 text-stone-800",
};

function ProfileAvatar({ name, image }: { name: string; image?: string | null }) {
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const showImage = Boolean(image && image !== brokenSrc);

  return (
    <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-xs font-semibold text-primary ring-1 ring-primary/15">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image!}
          alt={name || "User profile"}
          referrerPolicy="no-referrer"
          className="size-full object-cover"
          onError={() => setBrokenSrc(image ?? null)}
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, initialized, signOut } = useAuth();
  const { success, error: showError } = useToast();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("#")[0]));
  const visibleLinks = [
    ...navLinks.slice(0, 2),
    ...(user?.role === "user" ? [{ href: "/dashboard/user#assistant", label: "AI Assistant" }] : []),
    ...navLinks.slice(2),
  ];
  const showAuthenticatedMenu = initialized && !loading && Boolean(user);
  const showGuestActions = initialized && !loading && !user;

  const handleSignOut = async () => {
    setOpen(false);
    const wasOnDashboard = pathname.startsWith("/dashboard");

    try {
      await signOut();
      success("Signed out successfully.");
      if (wasOnDashboard) {
        router.replace("/");
      }
    } catch (caught) {
      const message =
        caught instanceof Error && caught.message.trim()
          ? caught.message
          : "Could not sign out cleanly. Please try again.";
      showError(message);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <Container className="flex h-18 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {visibleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {showAuthenticatedMenu && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-2.5 text-sm text-foreground transition-colors outline-none hover:bg-secondary/70 focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label="Open account menu"
              >
                <ProfileAvatar name={user.name || user.email} image={user.image} />
                <span className="hidden max-w-[140px] truncate text-xs font-medium lg:inline">
                  {user.name || user.email}
                </span>
                <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-60 p-1.5">
                <div className="px-2.5 py-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name || "KrishiHaat User"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn("shrink-0 rounded-full px-2 py-0 text-[10px] font-semibold", roleBadgeClass[user.role])}
                    >
                      {roleLabel[user.role]}
                    </Badge>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href={getDashboardPath(user.role)} />}>
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                  <UserRound className="size-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => void handleSignOut()}>
                  <LogOut className="size-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : showGuestActions ? (
            <>
              <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
                Login
              </Button>
              <Button nativeButton={false} render={<Link href="/register" />}>
                <ShoppingBasket data-icon="inline-start" />
                Join KrishiHaat
              </Button>
            </>
          ) : (
            <div className="h-9 w-32 animate-pulse rounded-full bg-secondary/70" aria-hidden="true" />
          )}
        </div>

        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-card text-foreground md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </Container>

      {open ? (
        <div className="border-t border-border/70 bg-background md:hidden">
          <Container className="flex flex-col gap-2 py-4">
            {visibleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium",
                  isActive(link.href) ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/70",
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border/70 pt-3">
              {showAuthenticatedMenu && user ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl border border-border/70 bg-card px-3 py-2.5">
                    <ProfileAvatar name={user.name || user.email} image={user.image} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name || "KrishiHaat User"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn("shrink-0 rounded-full px-2 py-0 text-[10px] font-semibold", roleBadgeClass[user.role])}
                    >
                      {roleLabel[user.role]}
                    </Badge>
                  </div>
                  <Button variant="outline" nativeButton={false} render={<Link href={getDashboardPath(user.role)} onClick={() => setOpen(false)} />}>
                    <LayoutDashboard data-icon="inline-start" />
                    Dashboard
                  </Button>
                  <Button variant="ghost" onClick={() => void handleSignOut()}>
                    <LogOut data-icon="inline-start" />
                    Logout
                  </Button>
                </>
              ) : showGuestActions ? (
                <>
                  <Button variant="outline" nativeButton={false} render={<Link href="/login" onClick={() => setOpen(false)} />}>
                    Login
                  </Button>
                  <Button nativeButton={false} render={<Link href="/register" onClick={() => setOpen(false)} />}>
                    <Wheat data-icon="inline-start" />
                    Create account
                  </Button>
                </>
              ) : (
                <div className="h-10 w-full animate-pulse rounded-lg bg-secondary/70" aria-hidden="true" />
              )}
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
