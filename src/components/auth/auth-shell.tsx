import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Sprout, Truck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Card, CardContent } from "@/components/ui/card";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  asideEyebrow: string;
  asideTitle: string;
  asideDescription: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

const highlights = [
  {
    icon: ShieldCheck,
    title: "Verified farm operators",
    description: "Every farmer group is reviewed by an admin before publishing harvest batches.",
  },
  {
    icon: Sprout,
    title: "Live harvest availability",
    description: "Browse real stock in kilograms with transparent prices, harvest dates, and delivery charges.",
  },
  {
    icon: Truck,
    title: "Farm-to-home tracking",
    description: "Follow each pre-order from confirmation to dispatch and doorstep delivery.",
  },
];

export function AuthShell({
  eyebrow,
  title,
  description,
  asideEyebrow,
  asideTitle,
  asideDescription,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="relative overflow-x-clip py-10 sm:py-14 lg:py-16">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_10%_15%,color-mix(in_oklch,var(--harvest)_22%,transparent),transparent_32%),radial-gradient(circle_at_90%_10%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent_28%)]" />
      <Container>
        <div className="grid items-start gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <section className="order-2 rounded-3xl border border-primary/12 bg-[linear-gradient(145deg,color-mix(in_oklch,var(--primary)_10%,var(--card)),color-mix(in_oklch,var(--harvest)_14%,var(--card)))] p-6 shadow-sm sm:p-8 lg:order-1 lg:sticky lg:top-24">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
              <Leaf className="size-3.5" />
              {asideEyebrow}
            </p>
            <h2 className="mt-5 font-serif text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
              {asideTitle}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
              {asideDescription}
            </p>

            <ul className="mt-7 space-y-4">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-border/60 bg-background/75 p-4 backdrop-blur-sm"
                  >
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.title}</p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-7 border-t border-primary/10 pt-5">
              <Link
                href="/harvests"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                Explore open harvests
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </section>

          <Card className="order-1 gap-0 border border-border/70 bg-card/95 py-0 shadow-lg shadow-primary/5 ring-0 lg:order-2">
            <CardContent className="p-6 sm:p-8">
              <p className="inline-flex items-center rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                {eyebrow}
              </p>
              <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
                {description}
              </p>

              <div className="mt-7">{children}</div>

              {footer ? (
                <div className="mt-6 border-t border-border/70 pt-5 text-sm text-muted-foreground">
                  {footer}
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </Container>
    </main>
  );
}
