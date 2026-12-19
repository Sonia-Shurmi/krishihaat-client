import Link from "next/link";
import { Globe2, Leaf, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Logo } from "@/components/layout/logo";

const quickLinks = [
  { href: "/harvests", label: "Browse Harvests" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About KrishiHaat" },
  { href: "/register", label: "Create Account" },
];

const supportLinks = [
  { href: "/dashboard/buyer", label: "Buyer Dashboard" },
  { href: "/dashboard/operator", label: "Operator Dashboard" },
  { href: "/login", label: "Login" },
];

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-[linear-gradient(180deg,color-mix(in_oklch,var(--secondary)_55%,white)_0%,var(--background)_100%)]">
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_0.7fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
            KrishiHaat connects real harvest batches from local farms to homes across Bangladesh.
            Pre-order fresh produce with transparent pricing, verified operators, and traceable orders.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {[Globe2, Leaf, Mail].map((Icon, i) => (
              <span
                key={i}
                className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
                aria-hidden="true"
              >
                <Icon className="size-4" />
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-serif text-base font-semibold text-foreground">Explore</h3>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-base font-semibold text-foreground">Account</h3>
          <ul className="mt-4 space-y-2.5">
            {supportLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-base font-semibold text-foreground">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>Dhaka, Bangladesh</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 shrink-0 text-primary" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 shrink-0 text-primary" />
              <span>support@krishihaat.local</span>
            </li>
          </ul>
          <p className="mt-4 rounded-xl border border-primary/10 bg-primary/5 px-3 py-2 text-xs leading-5 text-muted-foreground">
            Harvest pre-orders are fulfilled by verified farm operators. Availability depends on real batch stock.
          </p>
        </div>
      </Container>
      <div className="border-t border-border/60">
        <Container className="flex flex-col gap-2 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</p>
          <p>Fresh harvests, fair prices, trusted farms.</p>
        </Container>
      </div>
    </footer>
  );
}
