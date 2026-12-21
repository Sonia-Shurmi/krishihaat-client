"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Leaf, ShieldCheck, Sprout, Truck } from "lucide-react";
import { motion } from "framer-motion";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HarvestCard } from "@/components/marketplace/harvest-card";
import { HowItWorks } from "@/components/marketplace/how-it-works";
import { MarketplaceCta } from "@/components/marketplace/marketplace-cta";
import { Testimonials } from "@/components/marketplace/testimonials";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { getActiveCrops, getBatches } from "@/lib/api/marketplace";
import type { CropCategory } from "@/types";
import type { Batch, Crop } from "@/types/marketplace";

type LoadState = {
  loading: boolean;
  error: string | null;
  batches: Batch[];
  crops: Crop[];
};

const initialState: LoadState = { loading: true, error: null, batches: [], crops: [] };

export function HomeContent() {
  const [state, setState] = useState<LoadState>(initialState);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    void (async () => {
      await Promise.resolve();
      setState((prev) => ({ ...prev, loading: true, error: null }));

      try {
        const [batchResult, cropResult] = await Promise.allSettled([
          getBatches({ limit: 6, sort: "newest", availableOnly: true }),
          getActiveCrops(),
        ]);

        const batches = batchResult.status === "fulfilled" ? batchResult.value.items : [];
        const crops = cropResult.status === "fulfilled" ? cropResult.value : [];
        const error =
          batchResult.status === "rejected" && cropResult.status === "rejected"
            ? "We could not load marketplace data right now. Please try again."
            : null;

        if (active) setState({ loading: false, error, batches, crops });
      } catch {
        if (active) {
          setState({
            loading: false,
            error: "We could not load marketplace data right now. Please try again.",
            batches: [],
            crops: [],
          });
        }
      }
    })();

    return () => { active = false; };
  }, [reloadKey]);

  const categories = useMemo(() => {
    const counts = new Map<CropCategory, number>();
    for (const crop of state.crops) counts.set(crop.category, (counts.get(crop.category) ?? 0) + 1);
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [state.crops]);

  return (
    <main>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_18%,color-mix(in_oklch,var(--harvest)_30%,transparent),transparent_34%),radial-gradient(circle_at_88%_10%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent_28%),linear-gradient(180deg,color-mix(in_oklch,var(--secondary)_68%,white)_0%,var(--background)_100%)]" />
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: "easeOut" }}>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/75 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
              <Leaf className="size-3.5" />
              Farm-to-home harvest pre-orders
            </p>
            <h1 className="mt-5 max-w-2xl font-serif text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
              Reserve the harvest while it is still in the field.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              KrishiHaat brings verified farm operators and buyers together through clear, stock-aware harvest batches.
              Choose a crop, reserve a quantity, and follow the journey to your doorstep.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button nativeButton={false} render={<Link href="/batches" />} size="lg">
                Browse open harvests
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/about" />} size="lg">
                Our approach
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />Verified operators</span>
              <span className="inline-flex items-center gap-2"><Sprout className="size-4 text-primary" />Real batch stock</span>
              <span className="inline-flex items-center gap-2"><Truck className="size-4 text-primary" />Tracked fulfilment</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}>
          <Card className="border-primary/10 bg-card/80 p-2 shadow-xl shadow-primary/5 backdrop-blur">
            <CardContent className="relative overflow-hidden rounded-2xl bg-[linear-gradient(145deg,color-mix(in_oklch,var(--primary)_14%,var(--card)),color-mix(in_oklch,var(--harvest)_16%,var(--card)))] p-6 sm:p-8">
              <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Today&apos;s marketplace snapshot</p>
              <h2 className="mt-3 font-serif text-2xl font-semibold text-foreground sm:text-3xl">
                {state.loading ? "Gathering fresh batches..." : `${state.batches.length} harvests ready to explore`}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                Every listing shows its farm, district, harvest date, available quantity, minimum order, and price per kilogram.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
                  <p className="font-serif text-2xl font-semibold text-foreground">{state.loading ? "—" : state.crops.length}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Active crops</p>
                </div>
                <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
                  <p className="font-serif text-2xl font-semibold text-foreground">{state.loading ? "—" : categories.length}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Crop categories</p>
                </div>
              </div>
              <Button variant="outline" className="mt-6 w-full" nativeButton={false} render={<Link href="/batches" />}>
                See all harvests
                <ArrowRight data-icon="inline-end" />
              </Button>
            </CardContent>
          </Card>
          </motion.div>
        </Container>
      </section>

      <section className="py-14 sm:py-18">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Featured harvests</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">Fresh from verified farms</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
                These batches come directly from the public harvest API, so what you see reflects live availability.
              </p>
            </div>
            <Button variant="ghost" nativeButton={false} render={<Link href="/batches" />}>
              View marketplace
              <ArrowRight data-icon="inline-end" />
            </Button>
          </div>

          <div className="mt-8">
            {state.loading ? (
              <LoadingState label="Loading featured harvests..." />
            ) : state.error ? (
              <ErrorState message={state.error} onRetry={() => setReloadKey((key) => key + 1)} />
            ) : state.batches.length === 0 ? (
              <EmptyState
                title="No open harvests yet"
                description="Operators have not published an open batch right now. Check back soon."
                action={<Button nativeButton={false} render={<Link href="/batches" />}>Open marketplace</Button>}
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {state.batches.map((batch, index) => (
                  <motion.div
                    key={batch._id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
                  >
                    <HarvestCard batch={batch} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </Container>
      </section>

      <section className="border-y border-border/60 bg-secondary/40 py-14 sm:py-18">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Browse by crop family</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">What are you harvesting this season?</h2>
          </div>
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.loading ? (
              <div className="sm:col-span-2 lg:col-span-3"><LoadingState label="Loading crop categories..." /></div>
            ) : categories.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3">
                <EmptyState title="Categories will appear soon" description="Active crops from the backend will populate these cards." />
              </div>
            ) : (
              categories.map(([category, count]) => (
                <Link key={category} href={`/batches?category=${encodeURIComponent(category)}`}>
                  <Card className="group h-full gap-0 border-border/70 bg-card/85 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
                    <CardContent className="flex items-center justify-between p-5">
                      <div>
                        <p className="font-serif text-lg font-semibold text-foreground">{category}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{count} active crop{count === 1 ? "" : "s"}</p>
                      </div>
                      <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1" />
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </Container>
      </section>

      <HowItWorks />
      <Testimonials />
      <MarketplaceCta />
    </main>
  );
}
