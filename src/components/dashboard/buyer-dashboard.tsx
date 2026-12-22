"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bot, LoaderCircle, MapPin, Package, PencilLine, RefreshCw, Wallet } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/providers/auth-provider";
import { uploadImage } from "@/lib/api/dashboard";
import { useToast } from "@/components/providers/toast-provider";
import {
  askHarvestAssistant,
  getBuyerOverview,
  getMyOrders,
  getMyPayments,
  getMyProfile,
  initiatePayment,
  updateProfile,
  type AssistantMessage,
  type BuyerOverview,
  type Order,
  type PaymentRecord,
} from "@/lib/api/dashboard";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { redirectToPaymentGateway } from "@/lib/payments/gateway";
import { formatBdt, formatDate } from "@/lib/utils/format";
import type { AuthUser } from "@/types";

const EMPTY_OVERVIEW: BuyerOverview = { totalOrders: 0, activeOrders: 0, totalKgPurchased: 0, totalSpent: 0 };

function Metric({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Package }) {
  return (
    <Card className="gap-0 border-border/70 bg-card/90 shadow-sm">
      <CardContent className="flex items-center justify-between p-4 sm:p-5">
        <div><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-serif text-2xl font-semibold text-foreground">{value}</p></div>
        <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Icon className="size-5" /></span>
      </CardContent>
    </Card>
  );
}

export type BuyerView = "all" | "overview" | "orders" | "payments" | "assistant" | "profile";

export function BuyerDashboard({ view = "all" }: { view?: BuyerView }) {
  const { refresh } = useAuth();
  const { success, error: showError } = useToast();
  const [overview, setOverview] = useState<BuyerOverview>(EMPTY_OVERVIEW);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [savingProfile, setSavingProfile] = useState(false);
  const [busyOrder, setBusyOrder] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [nextOverview, nextOrders, nextPayments, nextProfile] = await Promise.all([
        getBuyerOverview(),
        getMyOrders(),
        getMyPayments(),
        getMyProfile(),
      ]);
      setOverview(nextOverview);
      setOrders(nextOrders);
      setPayments(nextPayments);
      setProfile(nextProfile);
    } catch (caught) {
      setLoadError(caught instanceof Error ? caught.message : "Could not load your buyer dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load, reloadKey]);

  const payForOrder = async (order: Order) => {
    setBusyOrder(order._id);
    try {
      const payment = await initiatePayment(order._id, "sslcommerz");
      redirectToPaymentGateway(payment.gatewayUrl, payment.provider);
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not start payment. Please try again.");
      setBusyOrder(null);
    }
  };

  const saveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setSavingProfile(true);
    try {
      const updated = await updateProfile({
        name: profile.name,
        image: profile.image ?? "",
        phone: profile.phone,
        district: profile.district,
        address: profile.address,
      });
      setProfile(updated);
      await refresh();
      success("Profile updated.");
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not update your profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const askQuestion = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || assistantBusy) return;
    const priorMessages = messages.slice(-6);
    setMessages((current) => [...current, { role: "user", content: text }]);
    setQuestion("");
    setAssistantBusy(true);
    setAssistantError(null);
    try {
      const answer = await askHarvestAssistant(text, priorMessages);
      setMessages((current) => [...current, { role: "assistant", content: answer.reply }]);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "The harvest assistant is temporarily unavailable.";
      setAssistantError(message);
      showError(message);
    } finally {
      setAssistantBusy(false);
    }
  };

  const show = (section: Exclude<BuyerView, "all">) => view === "all" || view === section;
  const visibleOrders = orderStatusFilter ? orders.filter((order) => order.status === orderStatusFilter) : orders;

  if (loading) return <LoadingState label="Loading your buyer workspace..." />;
  if (loadError) return <ErrorState message={loadError} onRetry={() => setReloadKey((value) => value + 1)} />;

  return (
    <div className="space-y-7">
      {show("overview") ? <section id="overview" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Buyer workspace</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">Your harvests, in one place</h1>
            <p className="mt-2 text-sm text-muted-foreground">Track orders, payments, delivery details, and get crop guidance.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setReloadKey((value) => value + 1)}>
            <RefreshCw data-icon="inline-start" /> Refresh
          </Button>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="All orders" value={String(overview.totalOrders)} icon={Package} />
          <Metric label="Active orders" value={String(overview.activeOrders)} icon={RefreshCw} />
          <Metric label="Quantity purchased" value={`${overview.totalKgPurchased} kg`} icon={MapPin} />
          <Metric label="Total spent" value={formatBdt(overview.totalSpent)} icon={Wallet} />
        </div>
      </section> : null}

      {show("orders") ? <section id="orders" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="font-serif text-2xl font-semibold text-foreground">My orders</h2><p className="mt-1 text-sm text-muted-foreground">Payment status is confirmed by the server, not by the payment redirect.</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Filter orders by status" className="h-9 rounded-lg border border-input bg-background px-3 text-sm" value={orderStatusFilter} onChange={(event) => setOrderStatusFilter(event.target.value)}>
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="dispatched">Dispatched</option>
              <option value="delivered">Delivered</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <Button variant="outline" size="sm" nativeButton={false} render={<Link href="/batches" />}>Browse batches</Button>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {visibleOrders.length ? visibleOrders.map((order) => (
            <Card key={order._id} className="gap-0 border-border/70 bg-card/90 shadow-sm">
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-foreground">{order.batchTitle}</h3><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></div>
                  <p className="mt-1 text-sm text-muted-foreground">{order.cropName} · {order.quantityKg} kg · {formatDate(order.createdAt)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Delivery: {order.deliveryAddress}, {order.deliveryDistrict}</p>
                  {order.paymentStatus === "refund_pending" ? <p className="mt-2 text-sm font-medium text-amber-800">Payment was validated but the order could not be completed; refund is pending.</p> : null}
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <span className="mr-1 font-semibold text-foreground">{formatBdt(order.totalAmount)}</span>
                  {order.status === "pending" && order.paymentStatus === "unpaid" ? (
                    <Button size="sm" disabled={busyOrder === order._id} onClick={() => void payForOrder(order)}>
                      {busyOrder === order._id ? <LoaderCircle className="animate-spin" data-icon="inline-start" /> : <Wallet data-icon="inline-start" />}
                      {busyOrder === order._id ? "Opening..." : "Pay now"}
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          )) : <EmptyState title={orderStatusFilter ? "No matching orders" : "No orders yet"} description={orderStatusFilter ? "Try a different order status." : "Browse open harvest batches to reserve your first order."} action={<Button nativeButton={false} render={<Link href="/batches" />}>Browse harvests</Button>} />}
        </div>
      </section> : null}

      {show("payments") ? <section className="scroll-mt-24">
        <h2 className="font-serif text-2xl font-semibold text-foreground">Payment history</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-border/70 bg-card/90">
          {payments.length ? (
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground"><tr><th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Provider</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Result</th></tr></thead>
              <tbody>{payments.map((payment) => {
                const demoOnly = payment.demoOnly || payment.tranId.startsWith("KH-SEED-");
                return <tr key={payment._id} className="border-b border-border/50 last:border-0"><td className="px-4 py-3 font-mono text-xs">{payment.tranId}</td><td className="px-4 py-3">{payment.cropName}</td><td className="px-4 py-3 capitalize">{payment.provider}{demoOnly ? <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900" aria-label="Synthetic demo payment; not gateway verified">DEMO ONLY</span> : null}</td><td className="px-4 py-3">{formatBdt(payment.amount)}</td><td className="px-4 py-3"><StatusBadge status={payment.status} /></td></tr>;
              })}</tbody>
            </table>
          ) : <p className="p-5 text-sm text-muted-foreground">Payment attempts will appear here.</p>}
        </div>
      </section> : null}

      {show("assistant") ? <section id="assistant" className="scroll-mt-24">
        <div className="flex items-start gap-3"><span className="rounded-xl bg-primary/10 p-2.5 text-primary"><Bot className="size-5" /></span><div><h2 className="font-serif text-2xl font-semibold text-foreground">Harvest assistant</h2><p className="mt-1 text-sm text-muted-foreground">Ask about crops and currently open batches. Answers use current platform data.</p></div></div>
        <Card className="mt-4 gap-0 border-border/70 bg-card/90 shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <div className="max-h-80 space-y-3 overflow-y-auto" aria-live="polite">
              {messages.length ? messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={message.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground" : "max-w-[85%] rounded-2xl bg-secondary px-4 py-3 text-sm text-foreground"}>
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
              )) : <p className="rounded-xl bg-secondary/60 p-4 text-sm text-muted-foreground">Try asking which harvests are available soon or how pre-orders work.</p>}
              {assistantBusy ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Checking current crop information...</p> : null}
            </div>
            {assistantError ? <p role="alert" className="mt-3 text-sm text-destructive">{assistantError}</p> : null}
            <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={(event) => void askQuestion(event)}>
              <Input value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={1000} placeholder="Ask a harvest or crop question..." aria-label="Ask the harvest assistant" disabled={assistantBusy} />
              <Button type="submit" disabled={assistantBusy || !question.trim()}>{assistantBusy ? "Thinking..." : "Ask"}</Button>
            </form>
          </CardContent>
        </Card>
      </section> : null}

      {show("profile") ? <section id="profile" className="scroll-mt-24">
        <div className="flex items-start gap-3"><span className="rounded-xl bg-primary/10 p-2.5 text-primary"><PencilLine className="size-5" /></span><div><h2 className="font-serif text-2xl font-semibold text-foreground">Delivery profile</h2><p className="mt-1 text-sm text-muted-foreground">Update the details used to prefill future orders.</p></div></div>
        {profile ? (
          <Card className="mt-4 gap-0 border-border/70 bg-card/90 shadow-sm">
            <CardContent className="p-4 sm:p-5">
              <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => void saveProfile(event)}>
                <div className="space-y-2"><Label htmlFor="buyer-name">Name</Label><Input id="buyer-name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} minLength={2} maxLength={80} required /></div>
                <div className="space-y-2"><Label htmlFor="buyer-image">Photo (ImgBB)</Label><Input id="buyer-image-file" type="file" accept="image/*" disabled={uploadingPhoto} onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; setUploadingPhoto(true); try { const uploaded = await uploadImage(file); setProfile({ ...profile, image: uploaded.url }); success("Image uploaded."); } catch (caught) { showError(caught instanceof Error ? caught.message : "Could not upload image."); } finally { setUploadingPhoto(false); event.currentTarget.value = ""; } }} /><Input id="buyer-image" type="url" maxLength={500} value={profile.image ?? ""} onChange={(event) => setProfile({ ...profile, image: event.target.value })} placeholder="or paste an image URL" /><p className="text-xs text-muted-foreground">{uploadingPhoto ? "Uploading image..." : "Upload a photo to ImgBB, or paste a URL."}</p></div>
                <div className="space-y-2"><Label htmlFor="buyer-phone">Phone</Label><Input id="buyer-phone" value={profile.phone ?? ""} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} maxLength={30} /></div>
                <div className="space-y-2"><Label htmlFor="buyer-district">District</Label><select id="buyer-district" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={profile.district ?? ""} onChange={(event) => setProfile({ ...profile, district: event.target.value })}><option value="">Select district</option>{BANGLADESH_DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select></div>
                <div className="space-y-2"><Label htmlFor="buyer-address">Address</Label><Input id="buyer-address" value={profile.address ?? ""} onChange={(event) => setProfile({ ...profile, address: event.target.value })} maxLength={300} /></div>
                <div className="flex items-center gap-2 sm:col-span-2"><Button type="submit" disabled={savingProfile}>{savingProfile ? "Saving..." : "Save profile"}</Button><span className="text-xs text-muted-foreground">{profile.email}</span></div>
              </form>
            </CardContent>
          </Card>
        ) : null}
      </section> : null}
    </div>
  );
}
