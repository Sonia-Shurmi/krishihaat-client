import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarDays, CheckCircle2, MapPin, Package, ShieldCheck, ShoppingBasket, Truck, Weight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HowItWorks } from "@/components/marketplace/how-it-works";
import { MarketplaceCta } from "@/components/marketplace/marketplace-cta";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "How It Works",
  description: "Understand the buyer and operator journey on KrishiHaat, from live batches to validated payment and delivery.",
};

const buyerRules = [
  { icon: CalendarDays, title: "Open batches only", text: "You can pre-order from batches that are open and whose harvest date has not passed." },
  { icon: Weight, title: "Whole, bounded quantities", text: "Quantity must be a whole number, meet the minimum order, and stay within available stock." },
  { icon: ShieldCheck, title: "Server-calculated totals", text: "The order amount is calculated by the backend, never trusted from the browser." },
  { icon: Truck, title: "Tracked fulfilment", text: "Your order follows the batch status through dispatch and delivery." },
];

const operatorRules = [
  { icon: BadgeCheck, title: "Verification first", text: "Only verified operators can create or edit batches. Personal profiles stay role-protected." },
  { icon: Package, title: "Active crops only", text: "A batch must use an active crop, and crops in use by batches cannot be deleted." },
  { icon: MapPin, title: "Local, specific listings", text: "Each batch names its district, farm, harvest date, price, and minimum order." },
  { icon: CheckCircle2, title: "Open-status editing", text: "Only open batches can be edited; dispatch and delivery transitions follow a fixed sequence." },
];

export default function HowItWorksPage() {
  return (
    <main>
      <PageHeader
        eyebrow="How it works"
        title="Clear steps, protected by clear rules"
        description="KrishiHaat keeps the marketplace simple on the surface and careful underneath. Here is what happens for buyers and farm operators."
      />

      <HowItWorks className="py-12 sm:py-14" />

      <section className="border-y border-border/60 bg-secondary/40 py-14 sm:py-18">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">For buyers</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
              Reserve only what is really available
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              The listing you see comes from the backend. Rules are checked again on the server when you pre-order, so
              the marketplace cannot sell more than the batch holds.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {buyerRules.map((rule) => (
              <Card key={rule.title} className="gap-0 border-border/70 bg-card/90 shadow-sm">
                <CardContent className="p-6">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <rule.icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">{rule.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{rule.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-18">
        <Container>
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">For operators</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
                Publish a batch with confidence
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                Verification and role checks keep farm management in the right hands. Batch editing is limited to the
                open stage, while stock changes are tied to validated payments rather than browser redirects.
              </p>
              <Button className="mt-6" variant="outline" nativeButton={false} render={<Link href="/about" />}>
                Read our approach
                <ArrowRight data-icon="inline-end" />
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {operatorRules.map((rule) => (
                <Card key={rule.title} className="gap-0 border-border/70 bg-card/85 shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <rule.icon className="size-5" />
                    </div>
                    <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">{rule.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{rule.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-border/60 bg-secondary/35 py-12 sm:py-14">
        <Container>
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ShoppingBasket className="size-6" />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-foreground sm:text-3xl">Ready to see a real batch?</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              The public marketplace is powered by the same APIs the rest of the platform uses. No sample harvests, no
              placeholder prices.
            </p>
            <Button className="mt-6" nativeButton={false} render={<Link href="/harvests" />}>
              Browse open harvests
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </Container>
      </section>

      <MarketplaceCta
        title="Know a grower who should be here?"
        description="KrishiHaat is built around verified operators and honest harvest information. Invite them to explore the platform."
      />
    </main>
  );
}
