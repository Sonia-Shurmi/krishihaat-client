"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, LockKeyhole, ShieldCheck } from "lucide-react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Container } from "@/components/layout/container";
import { HarvestImage } from "@/components/marketplace/harvest-image";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/providers/toast-provider";
import { createOrder, getMyProfile, initiatePayment, type Order } from "@/lib/api/dashboard";
import { getBatchById } from "@/lib/api/marketplace";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { redirectToPaymentGateway } from "@/lib/payments/gateway";
import { formatBdt, formatDate } from "@/lib/utils/format";
import type { AuthUser } from "@/types";
import type { Batch } from "@/types/marketplace";

function CheckoutForm({ id }: { id: string }) {
  const { error: showError } = useToast();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [provider, setProvider] = useState<"sslcommerz" | "stripe">("sslcommerz");

  useEffect(() => {
    let active = true;
    void Promise.allSettled([getBatchById(id), getMyProfile()])
      .then(([batchResult, profileResult]) => {
        if (!active) return;
        if (batchResult.status === "rejected") throw batchResult.reason;
        const loadedBatch = batchResult.value;
        setBatch(loadedBatch);
        setQuantity(String(loadedBatch.minOrderKg));
        if (profileResult.status === "fulfilled") {
          const loadedProfile = profileResult.value;
          setProfile(loadedProfile);
          setBuyerPhone(loadedProfile.phone ?? "");
          setDeliveryAddress(loadedProfile.address ?? "");
          setDeliveryDistrict(loadedProfile.district ?? "");
        } else {
          setError("We could not load your saved profile. Enter your delivery details to continue.");
        }
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Could not load checkout details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  const startPayment = async (targetOrder: Order) => {
    setSubmitting(true);
    setError(null);
    try {
      const payment = await initiatePayment(targetOrder._id, provider);
      redirectToPaymentGateway(payment.gatewayUrl, payment.provider);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Could not start secure checkout.";
      setError(message);
      showError(message);
      setSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!batch) return;
    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount < batch.minOrderKg || amount > batch.availableKg) {
      setError(`Enter a whole-number quantity between ${batch.minOrderKg} and ${batch.availableKg} kg.`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const created = await createOrder({
        batchId: batch._id,
        quantityKg: amount,
        buyerPhone: buyerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        deliveryDistrict,
      });
      setOrder(created);
      await startPayment(created);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "Could not create your order.";
      setError(message);
      showError(message);
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Container className="py-12"><LoadingState label="Preparing secure checkout..." /></Container>;
  }

  if (!batch) {
    return (
      <Container className="py-12">
        <ErrorState message={error ?? "This harvest is not available for checkout."} />
        <div className="mt-4 text-center">
          <Button variant="outline" nativeButton={false} render={<Link href={`/batches/${id}`} />}>Back to harvest</Button>
        </div>
      </Container>
    );
  }

  const quantityNumber = Number(quantity);
  const estimate = Number.isInteger(quantityNumber) && quantityNumber > 0
    ? quantityNumber * batch.pricePerKg + batch.deliveryCharge
    : null;

  return (
    <Container className="py-8 sm:py-12">
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/batches/${id}`} />} className="mb-5 -ml-2">
        <ArrowLeft data-icon="inline-start" />
        Back to harvest
      </Button>

      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="gap-0 border-border/70 bg-card/90 shadow-sm">
          <CardContent className="p-5 sm:p-7">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Buyer checkout</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">Reserve your harvest</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Your order is confirmed only after the payment provider validates payment and stock is reserved.
            </p>

            {error ? (
              <div role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                <p>{error}</p>
                {order ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" disabled={submitting} onClick={() => void startPayment(order)}>
                      Retry secure payment
                    </Button>
                    <Button size="sm" variant="outline" nativeButton={false} render={<Link href="/dashboard/user#orders" />}>
                      View order
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}

            {!order ? (
              <form className="mt-6 space-y-4" onSubmit={(event) => void handleSubmit(event)}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2"><Label htmlFor="checkout-name">Name</Label><Input id="checkout-name" value={profile?.name ?? ""} readOnly disabled className="bg-muted" /></div>
                  <div className="space-y-2"><Label htmlFor="checkout-email">Email</Label><Input id="checkout-email" value={profile?.email ?? ""} readOnly disabled className="bg-muted" /></div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkout-quantity">Quantity (whole kg)</Label>
                  <Input
                    id="checkout-quantity"
                    type="number"
                    min={batch.minOrderKg}
                    max={batch.availableKg}
                    step={1}
                    required
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    disabled={submitting || batch.status !== "open" || batch.availableKg <= 0}
                  />
                  <p className="text-xs text-muted-foreground">Minimum {batch.minOrderKg} kg; {batch.availableKg} kg currently available.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkout-phone">Contact phone</Label>
                  <Input id="checkout-phone" value={buyerPhone} onChange={(event) => setBuyerPhone(event.target.value)} minLength={6} maxLength={30} required disabled={submitting} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkout-address">Delivery address</Label>
                  <Input id="checkout-address" value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} minLength={5} maxLength={300} required disabled={submitting} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkout-district">Delivery district</Label>
                  <select
                    id="checkout-district"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    value={deliveryDistrict}
                    onChange={(event) => setDeliveryDistrict(event.target.value)}
                    required
                    disabled={submitting}
                  >
                    <option value="">Select a district</option>
                    {BANGLADESH_DISTRICTS.map((district) => <option key={district}>{district}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="checkout-provider">Payment method</Label>
                  <select
                    id="checkout-provider"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    value={provider}
                    onChange={(event) => setProvider(event.target.value as "sslcommerz" | "stripe")}
                    disabled={submitting}
                  >
                    <option value="sslcommerz">SSLCommerz (Bangladesh)</option>
                    <option value="stripe">Stripe (Card/International)</option>
                  </select>
                  <p className="text-xs text-muted-foreground">Choose your preferred secure payment provider. You will be redirected to the provider&apos;s page.</p>
                </div>
                <Button className="w-full" size="lg" type="submit" disabled={submitting || batch.status !== "open" || batch.availableKg <= 0}>
                  {submitting ? <LoaderCircle className="animate-spin" data-icon="inline-start" /> : <LockKeyhole data-icon="inline-start" />}
                  {submitting ? "Creating secure payment..." : provider === "stripe" ? "Continue to Stripe" : "Continue to SSLCommerz"}
                </Button>
              </form>
            ) : null}
          </CardContent>
        </Card>

        <Card className="h-fit gap-0 border-border/70 bg-card/90 shadow-sm">
          <HarvestImage src={batch.image} alt={batch.title} className="aspect-[16/9]" />
          <CardContent className="p-5 sm:p-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Order summary</p>
            <h2 className="mt-2 font-serif text-xl font-semibold text-foreground">{batch.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{batch.farmName} · {batch.district}</p>
            <div className="mt-4 space-y-2 border-t border-border/70 pt-4 text-sm">
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Price per kg</span><span>{formatBdt(batch.pricePerKg)}</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Estimated quantity</span><span>{quantityNumber || 0} kg</span></div>
              <div className="flex justify-between gap-4"><span className="text-muted-foreground">Delivery charge</span><span>{formatBdt(batch.deliveryCharge)}</span></div>
              <div className="flex justify-between gap-4 border-t border-border/70 pt-3 font-semibold"><span>Estimated total</span><span>{estimate === null ? "—" : formatBdt(estimate)}</span></div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              The server calculates the final total from current batch pricing. Harvest date: {formatDate(batch.harvestDate)}.
            </p>
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-secondary/60 p-3 text-xs leading-5 text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
              <p>Card and payment credentials are entered only on the provider&apos;s secure page.</p>
            </div>
            {profile ? <p className="mt-3 text-xs text-muted-foreground">Signed in as {profile.email}</p> : null}
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}

export function CheckoutView({ id }: { id: string }) {
  return (
    <main>
      <AuthGuard allowedRoles={["user"]}>
        <CheckoutForm id={id} />
      </AuthGuard>
    </main>
  );
}
