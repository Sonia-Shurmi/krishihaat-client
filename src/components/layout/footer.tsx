import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Logo } from "@/components/layout/logo";
import { CROP_CATEGORIES } from "@/lib/constants";

/** Brand marks are inline SVGs because this lucide-react version no longer exports brand icons. */
type BrandIcon = { className?: string };

function XLogo({ className }: BrandIcon) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookLogo({ className }: BrandIcon) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17.08 5.66 21.28 10.44 22v-7.03H7.9v-2.91h2.54V9.84c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.89h2.78l-.44 2.91h-2.34V22C18.34 21.28 22 17.08 22 12.06z" />
    </svg>
  );
}

function InstagramLogo({ className }: BrandIcon) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.42.56.22.96.48 1.38.9.42.42.68.82.9 1.38.17.43.37 1.06.42 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.42 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.17-1.06.37-2.23.42-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.42-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.17-.43-.37-1.06-.42-2.23C2.01 15.58 2 15.2 2 12s.01-3.58.07-4.85c.05-1.17.25-1.8.42-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.17 1.06-.37 2.23-.42C8.42 2.17 8.8 2.16 12 2.16zm0 3.68a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zm0 10.16a4 4 0 110-8 4 4 0 010 8zm6.4-10.36a1.44 1.44 0 100 2.88 1.44 1.44 0 000-2.88z" />
    </svg>
  );
}

const socialLinks = [
  { label: "X", href: "https://x.com", icon: XLogo },
  { label: "Facebook", href: "https://www.facebook.com", icon: FacebookLogo },
  { label: "Instagram", href: "https://www.instagram.com", icon: InstagramLogo },
];

const quickLinks = [
  { href: "/batches", label: "Browse Harvests" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About KrishiHaat" },
  { href: "/register", label: "Create Account" },
];

const supportLinks = [
  { href: "/dashboard/user", label: "Buyer Dashboard" },
  { href: "/dashboard/operator", label: "Operator Dashboard" },
  { href: "/login", label: "Login" },
];

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-[linear-gradient(180deg,color-mix(in_oklch,var(--secondary)_55%,white)_0%,var(--background)_100%)]">
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_0.7fr_0.7fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
            KrishiHaat connects real harvest batches from local farms to homes across Bangladesh.
            Pre-order fresh produce with transparent pricing, verified operators, and traceable orders.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <Icon className="size-4" />
              </a>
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
          <h3 className="font-serif text-base font-semibold text-foreground">Crop Categories</h3>
          <ul className="mt-4 space-y-2.5">
            {CROP_CATEGORIES.map((category) => (
              <li key={category}>
                <Link href={`/batches?category=${encodeURIComponent(category)}`} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                  {category}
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
