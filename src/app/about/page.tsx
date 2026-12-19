import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Leaf, MapPin, Package, ShieldCheck, Sprout, Truck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HowItWorks } from "@/components/marketplace/how-it-works";
import { MarketplaceCta } from "@/components/marketplace/marketplace-cta";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "About",
  description: "Learn why KrishiHaat connects Bangladeshi farms and home buyers through transparent harvest pre-orders.",
};

const principles = [
  {
    icon: ShieldCheck,
    title: "Verified operators",
    text: "Only verified farm operators can publish batches, so buyers know who is growing the food they reserve.",
  },
  {
    icon: Package,
    title: "Real stock, not guesses",
    text: "Each batch carries its own available quantity, harvest date, minimum order, and price per kilogram.",
  },
  {
    icon: CheckCircle2,
    title: "Payment before stock changes",
    text: "Inventory is reduced with a conditional update only after the payment gateway validates a transaction.",
  },
  {
    icon: Truck,
    title: "A visible fulfilment path",
    text: "Orders follow the batch from open to dispatched and delivered instead of disappearing into private chats.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <PageHeader
        eyebrow="About KrishiHaat"
        title="A fairer path from field to home"
        description="We built KrishiHaat for a simple problem: farmers deserve clearer demand, and families deserve to know where their food comes from."
      />

      <section className="py-14 sm:py-18">
        <Container className="grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Why we exist</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
              Pre-ordering should feel as trustworthy as the harvest itself
            </h2>
            <p className="mt-5 text-sm leading-8 text-muted-foreground sm:text-base">
              In a typical market conversation, price, quantity, and timing can change several times. KrishiHaat puts the
              important facts in one public batch listing: the crop, the farm, the district, the expected harvest date,
              and the remaining stock.
            </p>
            <p className="mt-4 text-sm leading-8 text-muted-foreground sm:text-base">
              Buyers reserve a whole-number quantity that meets the batch minimum. Operators see real demand before they
              harvest. The platform calculates the order total on the server and only confirms it after payment validation.
            </p>
            <Button className="mt-7" nativeButton={false} render={<Link href="/harvests" />}>
              Explore the marketplace
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>

          <Card className="gap-0 overflow-hidden border-primary/10 bg-[linear-gradient(145deg,color-mix(in_oklch,var(--primary)_12%,var(--card)),color-mix(in_oklch,var(--harvest)_18%,var(--card)))] p-2 shadow-lg shadow-primary/5">
            <CardContent className="rounded-2xl bg-background/75 p-7 sm:p-9">
              <Sprout className="size-9 text-primary" />
              <p className="mt-6 font-serif text-2xl leading-snug font-semibold text-foreground sm:text-3xl">
                “Grow with confidence. Reserve with clarity.”
              </p>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                That idea shapes every rule in the platform, from active-crop checks to role-based access and safe payment callbacks.
              </p>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-primary" />Local farms</span>
                <span className="inline-flex items-center gap-1.5"><Leaf className="size-3.5 text-primary" />Seasonal crops</span>
                <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-primary" />Role-based access</span>
              </div>
            </CardContent>
          </Card>
        </Container>
      </section>

      <section className="border-y border-border/60 bg-secondary/40 py-14 sm:py-18">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Our principles</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
              Rules that protect both sides of every harvest
            </h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {principles.map((principle) => (
              <Card key={principle.title} className="gap-0 border-border/70 bg-card/90 shadow-sm">
                <CardContent className="flex gap-4 p-6">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <principle.icon className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-foreground">{principle.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{principle.text}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <HowItWorks />
      <MarketplaceCta
        title="Be part of a clearer harvest season"
        description="Browse real farm batches, or join as an operator and publish your next harvest with confidence."
      />
    </main>
  );
}
