"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Leaf,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBasket,
  Weight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { HarvestImage } from "@/components/marketplace/harvest-image";
import { useAuth } from "@/components/providers/auth-provider";
import { Container } from "@/components/layout/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ApiRequestError, getBatchById } from "@/lib/api/marketplace";
import { formatBdt, formatDate, initials } from "@/lib/utils/format";
import type { Batch } from "@/types/marketplace";

type DetailState = {
  loading: boolean;
  error: string | null;
  notFound: boolean;
  batch: Batch | null;
};

const initialState: DetailState = { loading: true, error: null, notFound: false, batch: null };

const getBangladeshDateKey = (date: Date): string => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
};

const hasHarvestDatePassed = (value: string): boolean => {
  const harvestDate = new Date(value);
  return Number.isFinite(harvestDate.getTime()) &&
    getBangladeshDateKey(harvestDate) < getBangladeshDateKey(new Date());
};

export function HarvestDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState<DetailState>(initialState);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    void (async () => {
      await Promise.resolve();
      setState((prev) => ({ ...prev, loading: true, error: null, notFound: false }));

      try {
        const batch = await getBatchById(id);
        if (active) setState({ loading: false, error: null, notFound: false, batch });
      } catch (error) {
        if (!active) return;
        setState({
          loading: false,
          error: error instanceof Error ? error.message : "We could not load this harvest. Please try again.",
          notFound: error instanceof ApiRequestError && error.status === 404,
          batch: null,
        });
      }
    })();

    return () => { active = false; };
  }, [id, reloadKey]);

  const handlePreorder = () => {
    if (authLoading) return;
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/batches/${id}`)}`);
      return;
    }
    router.push(`/checkout/${id}`);
  };

  if (state.loading) {
    return (
      <main>
        <Container className="py-10"><LoadingState label="Loading harvest details..." /></Container>
      </main>
    );
  }

  if (state.error || !state.batch) {
    return (
      <main>
        <Container className="py-10">
          {state.notFound ? (
            <EmptyState
              title="Harvest not found"
              description="This batch may have been removed or the link may be incorrect."
              action={<Button nativeButton={false} render={<Link href="/batches" />}>Browse harvests</Button>}
            />
          ) : (
            <ErrorState message={state.error ?? "We could not load this harvest."} onRetry={() => setReloadKey((key) => key + 1)} />
          )}
        </Container>
      </main>
    );
  }

  const batch = state.batch;
  const isOpen = batch.status === "open";
  const isSoldOut = batch.availableKg <= 0;
  const isExpired = hasHarvestDatePassed(batch.harvestDate);
  const canPreorder = isOpen && !isSoldOut && !isExpired;

  const buttonLabel = authLoading
    ? "Checking your session..."
    : isExpired
      ? "Harvest date passed"
      : !canPreorder
        ? isSoldOut ? "Sold out" : "This batch is closed"
      : user
        ? "Preorder this harvest"
        : "Login to preorder";

  return (
    <main>
      <Container className="py-8 sm:py-10">
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/batches" />} className="mb-5 -ml-2">
          <ArrowLeft data-icon="inline-start" />
          Back to harvests
        </Button>

        <div className="grid gap-7 lg:grid-cols-[1.12fr_0.88fr]">
          <div className="space-y-6">
            <Card className="gap-0 overflow-hidden border-border/70 bg-card shadow-sm">
              <div className="group relative aspect-[16/10] overflow-hidden sm:aspect-[16/9]">
                <HarvestImage src={batch.image} alt={batch.title} />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <Badge className="rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur">{batch.category}</Badge>
                  <StatusBadge status={isSoldOut && isOpen ? "sold_out" : batch.status} className="shadow-sm" />
                </div>
              </div>
            </Card>

            <Card className="gap-0 border-border/70 bg-card/85 shadow-sm">
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><Leaf className="size-3.5 text-primary" />{batch.cropName}</span>
                  <span aria-hidden="true">•</span>
                  <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-primary" />{batch.district}</span>
                </div>
                <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{batch.title}</h1>
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted-foreground sm:text-base">{batch.description}</p>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/70 p-4">
                    <CalendarDays className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Expected harvest</p>
                      <p className="mt-1 font-semibold text-foreground">{formatDate(batch.harvestDate)}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/70 p-4">
                    <Weight className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Available to reserve</p>
                      <p className="mt-1 font-semibold text-foreground">{batch.availableKg} kg of {batch.totalKg} kg</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/70 p-4">
                    <Package className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Minimum order</p>
                      <p className="mt-1 font-semibold text-foreground">{batch.minOrderKg} kg (whole numbers only)</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/70 p-4">
                    <Clock3 className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Delivery charge</p>
                      <p className="mt-1 font-semibold text-foreground">{formatBdt(batch.deliveryCharge)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="gap-0 border-border/70 bg-card/85 shadow-sm">
              <CardContent className="p-6 sm:p-8">
                <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Meet the farm</p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 font-serif text-lg font-semibold text-primary">
                    {initials(batch.operatorName)}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{batch.farmName}</p>
                    <p className="text-sm text-muted-foreground">Operated by {batch.operatorName}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-primary" />{batch.district}, Bangladesh</span>
                  <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-primary" />Verified farm operator</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-22 gap-0 border-primary/15 bg-card shadow-lg shadow-primary/5">
              <CardContent className="p-6 sm:p-7">
                <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Pre-order price</p>
                <div className="mt-3 flex items-end gap-2">
                  <span className="font-serif text-4xl font-semibold text-foreground">{formatBdt(batch.pricePerKg)}</span>
                  <span className="pb-1 text-sm text-muted-foreground">/ kg</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">
                  The final order total is calculated by the server after you choose a whole-number quantity.
                </p>

                <div className="mt-6 space-y-3 border-t border-border/70 pt-5 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Available stock</span>
                    <span className="font-medium text-foreground">{batch.availableKg} kg</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Minimum order</span>
                    <span className="font-medium text-foreground">{batch.minOrderKg} kg</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-muted-foreground">Delivery charge</span>
                    <span className="font-medium text-foreground">{formatBdt(batch.deliveryCharge)}</span>
                  </div>
                </div>

                <Button
                  className="mt-6 w-full"
                  size="lg"
                  disabled={authLoading || !canPreorder}
                  onClick={handlePreorder}
                >
                  <ShoppingBasket data-icon="inline-start" />
                  {buttonLabel}
                </Button>
                {isExpired ? (
                  <p role="status" className="mt-3 text-sm text-amber-800">
                    Pre-orders are closed because this harvest date has passed.
                  </p>
                ) : null}

                <div className="mt-5 flex items-start gap-2 rounded-xl bg-secondary/60 p-3 text-xs leading-5 text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <p>Stock is reduced only after a validated payment. Your order is never confirmed from a browser redirect alone.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </main>
  );
}
