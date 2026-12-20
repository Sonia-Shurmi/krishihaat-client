"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, RotateCcw, XCircle } from "lucide-react";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Container } from "@/components/layout/container";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getOrderPaymentResult, type Order, type PaymentRecord } from "@/lib/api/dashboard";
import { formatBdt, formatDate } from "@/lib/utils/format";

type ResultStatus = "success" | "fail" | "cancel";
type ResultState = {
  loading: boolean;
  error: string | null;
  order: Order | null;
  payment: PaymentRecord | null;
};

const initialState: ResultState = { loading: true, error: null, order: null, payment: null };

function ResultContent({ status }: { status: ResultStatus }) {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [state, setState] = useState<ResultState>(initialState);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!orderId) {
      const timer = window.setTimeout(() => setState({ loading: false, error: null, order: null, payment: null }), 0);
      return () => window.clearTimeout(timer);
    }

    let active = true;
    let attempts = 0;
    let timer: number;
    const loadResult = async () => {
      if (!active) return;
      try {
        const result = await getOrderPaymentResult(orderId);
        if (!active) return;
        setState({ loading: false, error: null, order: result.order, payment: result.payment });
        if (
          attempts < 3 &&
          result.order.paymentStatus === "unpaid" &&
          result.order.status === "pending"
        ) {
          attempts += 1;
          timer = window.setTimeout(() => void loadResult(), 1800);
        }
      } catch (caught) {
        if (!active) return;
        setState({
          loading: false,
          error: caught instanceof Error ? caught.message : "Could not verify the order status.",
          order: null,
          payment: null,
        });
      }
    };

    timer = window.setTimeout(() => void loadResult(), 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [orderId, retry]);

  const order = state.order;
  const demoOnly =
    state.payment?.demoOnly === true ||
    state.payment?.tranId.startsWith("KH-SEED-") === true ||
    order?.tranId.startsWith("KH-SEED-") === true;
  const confirmed = !demoOnly && order?.status === "confirmed" && order.paymentStatus === "paid";
  const refundPending = order?.status === "cancelled" && order.paymentStatus === "refund_pending";
  const pending = order?.status === "pending" && order.paymentStatus === "unpaid";
  const heading = demoOnly
    ? "Demo payment record - not gateway verified"
    : confirmed
    ? "Payment verified"
    : refundPending
      ? "Payment received, refund pending"
      : pending
        ? "Payment confirmation is processing"
        : status === "cancel"
          ? "Payment was cancelled"
          : "Payment was not confirmed";
  const message = demoOnly
    ? "This synthetic seed record is for demonstration only. No SSLCommerz validation was performed."
    : confirmed
    ? "The server verified your payment and confirmed the order. Inventory has been reserved."
    : refundPending
      ? "Your payment was verified, but the order could not be completed. The order is cancelled and a refund is pending."
      : pending
        ? "We have not confirmed this payment yet. This page checked the order with KrishiHaat; you can review it again from your orders."
        : "The order is not marked as paid. You can review its latest status or contact support if your payment provider charged you.";

  return (
    <Container className="py-12">
      {state.loading ? (
        <LoadingState label="Verifying payment with KrishiHaat..." />
      ) : state.error ? (
        <ErrorState message={state.error} onRetry={() => { setState({ ...state, loading: true, error: null }); setRetry((value) => value + 1); }} />
      ) : (
        <Card className="mx-auto max-w-2xl gap-0 border-border/70 bg-card/90 shadow-sm">
          <CardContent className="p-6 text-center sm:p-9">
            {confirmed ? (
              <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
            ) : refundPending ? (
              <RotateCcw className="mx-auto size-12 text-amber-600" />
            ) : pending ? (
              <Clock3 className="mx-auto size-12 text-amber-600" />
            ) : (
              <XCircle className="mx-auto size-12 text-destructive" />
            )}
            <h1 className="mt-4 font-serif text-3xl font-semibold text-foreground">{heading}</h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">{message}</p>

            {order ? (
              <div className="mt-6 rounded-xl border border-border/70 bg-background/70 p-4 text-left">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{order.batchTitle}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{order.cropName} · {formatDate(order.harvestDate)}</p>
                  </div>
                  <StatusBadge status={order.paymentStatus} />
                </div>
                <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <p><span className="text-muted-foreground">Order:</span> {order._id}</p>
                  <p><span className="text-muted-foreground">Quantity:</span> {order.quantityKg} kg</p>
                  <p><span className="text-muted-foreground">Total:</span> {formatBdt(order.totalAmount)}</p>
                  <p><span className="text-muted-foreground">Payment record:</span> {demoOnly ? "Demo only - not gateway verified" : state.payment?.status ?? "Not received"}</p>
                </div>
              </div>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                {searchParams.get("reason") === "stock_unavailable_refund_pending"
                  ? "Stock was unavailable after payment validation. Sign in and open your order to see its confirmed refund status."
                  : "No order reference was provided, so the browser redirect alone cannot confirm a payment."}
              </p>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button nativeButton={false} render={<Link href="/dashboard/user#orders" />}>View my orders</Button>
              <Button variant="outline" nativeButton={false} render={<Link href="/batches" />}>Browse harvests</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </Container>
  );
}

export function PaymentResultView({ status }: { status: ResultStatus }) {
  return (
    <main>
      <AuthGuard allowedRoles={["user"]}>
        <ResultContent status={status} />
      </AuthGuard>
    </main>
  );
}
