"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogOut, LayoutDashboard, ShoppingBasket, Wheat } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/harvests", label: "Harvests" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About" },
];

const dashboardHref = (role?: string) => {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/buyer";
};

export function Navbar() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <Container className="flex h-18 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {navLinks.map((link) => (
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
          {!loading && user ? (
            <>
              <Button variant="ghost" nativeButton={false} render={<Link href={dashboardHref(user.role)} />}>
                <LayoutDashboard data-icon="inline-start" />
                Dashboard
              </Button>
              <div className="hidden max-w-[180px] truncate rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground lg:block">
                {user.name || user.email}
              </div>
              <Button variant="outline" onClick={() => void signOut()}>
                <LogOut data-icon="inline-start" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
                Login
              </Button>
              <Button nativeButton={false} render={<Link href="/register" />}>
                <ShoppingBasket data-icon="inline-start" />
                Join KrishiHaat
              </Button>
            </>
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
            {navLinks.map((link) => (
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
              {!loading && user ? (
                <>
                  <Button variant="outline" nativeButton={false} render={<Link href={dashboardHref(user.role)} onClick={() => setOpen(false)} />}>
                    <LayoutDashboard data-icon="inline-start" />
                    Dashboard
                  </Button>
                  <Button variant="ghost" onClick={() => { setOpen(false); void signOut(); }}>
                    <LogOut data-icon="inline-start" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" nativeButton={false} render={<Link href="/login" onClick={() => setOpen(false)} />}>
                    Login
                  </Button>
                  <Button nativeButton={false} render={<Link href="/register" onClick={() => setOpen(false)} />}>
                    <Wheat data-icon="inline-start" />
                    Create account
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
