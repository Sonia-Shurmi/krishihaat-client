import Link from "next/link";
import { ArrowRight, Leaf, ShieldCheck, Tractor, Truck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const highlights = [
  {
    icon: Tractor,
    title: "Real harvest batches",
    text: "Farm operators list upcoming harvests with clear quantity, date, and price.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted pre-orders",
    text: "Orders are tied to real stock and verified payment before confirmation.",
  },
  {
    icon: Truck,
    title: "Farm to home flow",
    text: "Track batch progress from open harvest to dispatch and delivery.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_20%,color-mix(in_oklch,var(--harvest)_28%,transparent),transparent_35%),radial-gradient(circle_at_85%_15%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent_30%),linear-gradient(180deg,color-mix(in_oklch,var(--secondary)_65%,white)_0%,var(--background)_100%)]" />
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
              <Leaf className="size-3.5" />
              Farm-to-home marketplace
            </p>
            <h1 className="mt-5 max-w-2xl font-serif text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
              Fresh harvests, reserved before they leave the field.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              KrishiHaat connects local farm operators and buyers through transparent harvest batches.
              The next pages will bring listings, orders, and dashboards on top of this foundation.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button nativeButton={false} render={<Link href="/harvests" />} size="lg">
                Browse harvests
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/register" />} size="lg">
                Create account
              </Button>
            </div>
          </div>

          <Card className="border-primary/10 bg-card/80 shadow-sm backdrop-blur">
            <CardContent className="p-6 sm:p-8">
              <p className="text-sm font-medium text-primary">Foundation ready</p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-foreground">Built for the full KrishiHaat flow</h2>
              <div className="mt-6 space-y-4">
                {highlights.map((item) => (
                  <div key={item.title} className="flex gap-4 rounded-2xl border border-border/70 bg-background/70 p-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <item.icon className="size-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{item.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </Container>
      </section>
    </main>
  );
}
