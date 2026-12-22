"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, LoaderCircle, PencilLine, Plus, RefreshCw, Trash2, Truck, Wheat, X } from "lucide-react";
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
  createBatch,
  deleteBatch,
  getBatchOrders,
  getMyBatches,
  getMyProfile,
  getOperatorOverview,
  updateBatch,
  updateBatchStatus,
  updateProfile,
  type BatchOrders,
  type OperatorOverview,
  type Order,
} from "@/lib/api/dashboard";
import { getActiveCrops } from "@/lib/api/marketplace";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import { formatBdt, formatDate, getBangladeshDateInputValue } from "@/lib/utils/format";
import type { AuthUser, BatchStatus } from "@/types";
import type { Batch, Crop } from "@/types/marketplace";

type BatchDraft = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
};

const blankDraft = (): BatchDraft => ({
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "",
  deliveryCharge: "0",
});

const draftForBatch = (batch: Batch): BatchDraft => ({
  cropId: batch.cropId,
  title: batch.title,
  description: batch.description,
  image: batch.image ?? "",
  district: batch.district,
  harvestDate: new Date(batch.harvestDate).toISOString().slice(0, 10),
  totalKg: String(batch.totalKg),
  pricePerKg: String(batch.pricePerKg),
  minOrderKg: String(batch.minOrderKg),
  deliveryCharge: String(batch.deliveryCharge),
});

const numericDraft = (draft: BatchDraft) => ({
  cropId: draft.cropId,
  title: draft.title.trim(),
  description: draft.description.trim(),
  image: draft.image.trim(),
  district: draft.district,
  harvestDate: draft.harvestDate,
  totalKg: Number(draft.totalKg),
  pricePerKg: Number(draft.pricePerKg),
  minOrderKg: Number(draft.minOrderKg),
  deliveryCharge: Number(draft.deliveryCharge),
});

const EMPTY_OVERVIEW: OperatorOverview = {
  totalBatches: 0,
  openBatches: 0,
  totalKgSold: 0,
  totalRevenue: 0,
  isVerified: false,
};

function BatchForm({
  draft,
  setDraft,
  crops,
  saving,
  onSubmit,
  onCancel,
  editing,
  currentBatch,
}: {
  draft: BatchDraft;
  setDraft: (draft: BatchDraft) => void;
  crops: Crop[];
  saving: boolean;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onCancel?: () => void;
  editing: boolean;
  currentBatch?: Batch;
}) {
  const cropOptions = currentBatch && !crops.some((crop) => crop._id === currentBatch.cropId)
    ? [{ _id: currentBatch.cropId, name: `${currentBatch.cropName} (currently linked)`, category: currentBatch.category }, ...crops]
    : crops;
  const field = <K extends keyof BatchDraft>(key: K, value: BatchDraft[K]) => setDraft({ ...draft, [key]: value });
  const [uploadingImage, setUploadingImage] = useState(false);
  const { success, error: showError } = useToast();
  return (
    <Card className="gap-0 border-primary/20 bg-card shadow-sm">
      <CardContent className="p-4 sm:p-5">
        <h3 className="font-serif text-xl font-semibold text-foreground">{editing ? "Edit open batch" : "Publish a harvest batch"}</h3>
        <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={onSubmit}>
          <div className="space-y-2"><Label htmlFor="batch-crop">Crop</Label><select id="batch-crop" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" required value={draft.cropId} onChange={(event) => field("cropId", event.target.value)}><option value="">Select an active crop</option>{cropOptions.map((crop) => <option key={crop._id} value={crop._id}>{crop.name} · {crop.category}</option>)}</select></div>
          <div className="space-y-2"><Label htmlFor="batch-title">Batch title</Label><Input id="batch-title" minLength={4} maxLength={120} required value={draft.title} onChange={(event) => field("title", event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="batch-district">Farm district</Label><select id="batch-district" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" required value={draft.district} onChange={(event) => field("district", event.target.value)}><option value="">Select district</option>{BANGLADESH_DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select></div>
          <div className="space-y-2"><Label htmlFor="batch-date">Harvest date</Label><Input id="batch-date" type="date" min={getBangladeshDateInputValue()} required value={draft.harvestDate} onChange={(event) => field("harvestDate", event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="batch-total">Total quantity (kg)</Label><Input id="batch-total" type="number" min={1} step={1} required value={draft.totalKg} onChange={(event) => field("totalKg", event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="batch-minimum">Minimum order (kg)</Label><Input id="batch-minimum" type="number" min={1} step={1} required value={draft.minOrderKg} onChange={(event) => field("minOrderKg", event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="batch-price">Price per kg (BDT)</Label><Input id="batch-price" type="number" min={1} step="0.01" required value={draft.pricePerKg} onChange={(event) => field("pricePerKg", event.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="batch-delivery">Delivery charge (BDT)</Label><Input id="batch-delivery" type="number" min={0} step="0.01" required value={draft.deliveryCharge} onChange={(event) => field("deliveryCharge", event.target.value)} /></div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="batch-image">Batch image (ImgBB)</Label>
            <Input id="batch-image-file" type="file" accept="image/*" disabled={uploadingImage} onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; setUploadingImage(true); try { const uploaded = await uploadImage(file); field("image", uploaded.url); success("Image uploaded."); } catch (caught) { showError(caught instanceof Error ? caught.message : "Could not upload image."); } finally { setUploadingImage(false); event.currentTarget.value = ""; } }} />
            <Input id="batch-image" type="url" maxLength={500} value={draft.image} onChange={(event) => field("image", event.target.value)} placeholder="or paste an image URL" />
            <p className="text-xs text-muted-foreground">{uploadingImage ? "Uploading image..." : "Upload a batch image to ImgBB, or paste a URL."}</p>
          </div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="batch-description">Description</Label><textarea id="batch-description" className="min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" minLength={10} maxLength={2000} required value={draft.description} onChange={(event) => field("description", event.target.value)} /></div>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="submit" disabled={saving || uploadingImage}>{saving ? <LoaderCircle className="animate-spin" data-icon="inline-start" /> : <Check data-icon="inline-start" />}{saving ? "Saving..." : editing ? "Save changes" : "Publish batch"}</Button>
            {onCancel ? <Button type="button" variant="outline" onClick={onCancel}><X data-icon="inline-start" />Cancel</Button> : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <Card className="gap-0 border-border/70 bg-card/90 shadow-sm"><CardContent className="p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-serif text-2xl font-semibold text-foreground">{value}</p></CardContent></Card>;
}

export type OperatorView = "all" | "overview" | "add-batch" | "my-batches" | "profile";

export function OperatorDashboard({ view = "all", focusBatchId }: { view?: OperatorView; focusBatchId?: string }) {
  const { user, refresh } = useAuth();
  const { success, error: showError } = useToast();
  const [overview, setOverview] = useState<OperatorOverview>(EMPTY_OVERVIEW);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [draft, setDraft] = useState<BatchDraft>(blankDraft());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyBatch, setBusyBatch] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);
  const [ordersByBatch, setOrdersByBatch] = useState<Record<string, BatchOrders>>({});
  const [loadingOrders, setLoadingOrders] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [nextOverview, nextBatches, nextCrops, nextProfile] = await Promise.all([
        getOperatorOverview(),
        getMyBatches(),
        getActiveCrops(),
        getMyProfile(),
      ]);
      setOverview(nextOverview);
      setBatches(nextBatches);
      setCrops(nextCrops);
      setProfile(nextProfile);
      if (focusBatchId && nextBatches.some((batch) => batch._id === focusBatchId)) {
        const result = await getBatchOrders(focusBatchId);
        setOrdersByBatch((current) => ({ ...current, [focusBatchId]: result }));
      }
    } catch (caught) {
      setLoadError(caught instanceof Error ? caught.message : "Could not load your operator workspace.");
    } finally {
      setLoading(false);
    }
  }, [focusBatchId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load, reloadKey]);
  const verified = user?.role === "operator" && overview.isVerified;

  const saveBatch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!verified) return;
    const data = numericDraft(draft);
    if (!Number.isInteger(data.totalKg) || !Number.isInteger(data.minOrderKg) || data.minOrderKg > data.totalKg) {
      showError("Quantities must be whole numbers and the minimum cannot exceed the total.");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const update: Partial<typeof data> = { ...data };
        const currentBatch = batches.find((batch) => batch._id === editingId);
        if (currentBatch?.cropId === update.cropId) delete update.cropId;
        await updateBatch(editingId, update);
        success("Batch updated.");
      } else {
        await createBatch(data);
        success("Batch published.");
      }
      setEditingId(null);
      setShowCreate(false);
      setDraft(blankDraft());
      setReloadKey((value) => value + 1);
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not save this batch.");
    } finally {
      setSaving(false);
    }
  };

  const changeBatchStatus = async (batch: Batch, status: BatchStatus) => {
    setBusyBatch(batch._id);
    try {
      await updateBatchStatus(batch._id, status);
      success(`Batch marked ${status}.`);
      setConfirmCancel(null);
      setReloadKey((value) => value + 1);
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not update batch status.");
    } finally {
      setBusyBatch(null);
    }
  };

  const removeBatch = async (id: string) => {
    setBusyBatch(id);
    try {
      await deleteBatch(id);
      success("Batch deleted.");
      setConfirmDelete(null);
      setReloadKey((value) => value + 1);
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not delete this batch.");
    } finally {
      setBusyBatch(null);
    }
  };

  const toggleOrders = async (batchId: string) => {
    if (ordersByBatch[batchId]) {
      setOrdersByBatch((current) => {
        const next = { ...current };
        delete next[batchId];
        return next;
      });
      return;
    }
    setLoadingOrders(batchId);
    try {
      const result = await getBatchOrders(batchId);
      setOrdersByBatch((current) => ({ ...current, [batchId]: result }));
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not load batch orders.");
    } finally {
      setLoadingOrders(null);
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
        farmName: profile.farmName,
      });
      setProfile(updated);
      await refresh();
      success("Farm profile updated.");
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not update farm profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const districtOptions = useMemo(() => BANGLADESH_DISTRICTS, []);
  const show = (section: Exclude<OperatorView, "all">) => view === "all" || view === section;
  const visibleBatches = focusBatchId ? batches.filter((batch) => batch._id === focusBatchId) : batches;

  if (loading) return <LoadingState label="Loading your farm workspace..." />;
  if (loadError) return <ErrorState message={loadError} onRetry={() => setReloadKey((value) => value + 1)} />;

  return (
    <div className="space-y-7">
      {show("overview") ? <section id="overview" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Farm workspace</p><h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">Manage your harvests</h1><p className="mt-2 text-sm text-muted-foreground">Publish open batches and track orders from your farm.</p></div>
          <Button variant="outline" size="sm" onClick={() => setReloadKey((value) => value + 1)}><RefreshCw data-icon="inline-start" />Refresh</Button>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="All batches" value={String(overview.totalBatches)} />
          <Stat label="Open batches" value={String(overview.openBatches)} />
          <Stat label="Kg sold" value={`${overview.totalKgSold} kg`} />
          <Stat label="Validated revenue" value={formatBdt(overview.totalRevenue)} />
        </div>
        {!verified ? <div role="status" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"><strong>Admin verification required.</strong> You can view this workspace, but batch publishing and changes stay disabled until your operator account is verified.</div> : null}
      </section> : null}

      <section id="batches" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-serif text-2xl font-semibold text-foreground">{view === "add-batch" ? "Add a harvest batch" : "My batches"}</h2><p className="mt-1 text-sm text-muted-foreground">Only open batches can be edited; status transitions are enforced by the API.</p></div>
          {verified && view !== "add-batch" ? <Button onClick={() => { setShowCreate((value) => !value); setEditingId(null); setDraft(blankDraft()); }}><Plus data-icon="inline-start" />New batch</Button> : null}
        </div>
        {(view === "add-batch" || (view === "all" && showCreate)) && verified ? <BatchForm draft={draft} setDraft={setDraft} crops={crops} saving={saving} onSubmit={saveBatch} onCancel={() => setShowCreate(false)} editing={false} /> : null}
        {editingId ? <BatchForm draft={draft} setDraft={setDraft} crops={crops} saving={saving} onSubmit={saveBatch} onCancel={() => { setEditingId(null); setDraft(blankDraft()); }} editing currentBatch={batches.find((batch) => batch._id === editingId)} /> : null}
        {view !== "add-batch" && visibleBatches.length ? visibleBatches.map((batch) => (
          <Card key={batch._id} className="gap-0 border-border/70 bg-card/90 shadow-sm">
            <CardContent className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-foreground">{batch.title}</h3><StatusBadge status={batch.status} />{batch.availableKg === 0 && batch.status === "open" ? <StatusBadge status="sold_out" /> : null}</div>
                  <p className="mt-1 text-sm text-muted-foreground">{batch.cropName} · {batch.district} · harvest {formatDate(batch.harvestDate)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{batch.availableKg} of {batch.totalKg} kg available · {formatBdt(batch.pricePerKg)}/kg · minimum {batch.minOrderKg} kg</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" disabled={loadingOrders === batch._id} onClick={() => void toggleOrders(batch._id)}>{loadingOrders === batch._id ? "Loading..." : ordersByBatch[batch._id] ? "Hide orders" : "View orders"}</Button>
                  {verified && batch.status === "open" ? <>
                    <Button size="sm" variant="outline" onClick={() => { setEditingId(batch._id); setShowCreate(false); setDraft(draftForBatch(batch)); }}><PencilLine data-icon="inline-start" />Edit</Button>
                    <Button size="sm" variant="outline" disabled={busyBatch === batch._id} onClick={() => void changeBatchStatus(batch, "dispatched")}><Truck data-icon="inline-start" />Dispatch</Button>
                    <Button size="sm" variant="outline" disabled={busyBatch === batch._id} onClick={() => setConfirmCancel(confirmCancel === batch._id ? null : batch._id)}><X data-icon="inline-start" />Cancel</Button>
                    <Button size="sm" variant="destructive" disabled={busyBatch === batch._id} onClick={() => setConfirmDelete(confirmDelete === batch._id ? null : batch._id)}><Trash2 data-icon="inline-start" />Delete</Button>
                  </> : null}
                  {verified && batch.status === "dispatched" ? <Button size="sm" disabled={busyBatch === batch._id} onClick={() => void changeBatchStatus(batch, "delivered")}><Check data-icon="inline-start" />Mark delivered</Button> : null}
                </div>
              </div>
              {confirmDelete === batch._id ? <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm"><span className="mr-auto text-destructive">Delete this batch? Batches with paid/confirmed orders cannot be deleted.</span><Button size="sm" variant="outline" onClick={() => setConfirmDelete(null)}>Keep batch</Button><Button size="sm" variant="destructive" disabled={busyBatch === batch._id} onClick={() => void removeBatch(batch._id)}>Confirm delete</Button></div> : null}
              {confirmCancel === batch._id ? <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm"><span className="mr-auto text-amber-950">Cancel this batch? Active orders will be cancelled and paid buyers will be marked refund pending.</span><Button size="sm" variant="outline" onClick={() => setConfirmCancel(null)}>Keep batch</Button><Button size="sm" variant="destructive" disabled={busyBatch === batch._id} onClick={() => void changeBatchStatus(batch, "cancelled")}>Confirm cancel</Button></div> : null}
               {ordersByBatch[batch._id] ? <BatchOrderList data={ordersByBatch[batch._id]!} /> : null}
            </CardContent>
          </Card>
        )) : view === "add-batch" ? null : focusBatchId ? <EmptyState title="Batch not found" description="This batch is not available or does not belong to your account." /> : <EmptyState title="No batches yet" description={verified ? "Create your first harvest batch to begin accepting pre-orders." : "Your batches will appear here after they are published."} />}
      </section>

      {view === "all" ? <section id="orders" className="scroll-mt-24">
        <h2 className="font-serif text-2xl font-semibold text-foreground">Order workflow</h2>
        <p className="mt-1 text-sm text-muted-foreground">Orders are visible only for batches owned by your account. Use each batch&apos;s order list to review buyer and fulfillment status.</p>
      </section> : null}

      {profile && show("profile") ? <section id="profile" className="scroll-mt-24">
        <div className="flex items-center gap-2"><Wheat className="size-5 text-primary" /><h2 className="font-serif text-2xl font-semibold text-foreground">Farm profile</h2></div>
        <Card className="mt-4 gap-0 border-border/70 bg-card/90 shadow-sm"><CardContent className="p-4 sm:p-5">
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => void saveProfile(event)}>
            <div className="space-y-2"><Label htmlFor="operator-name">Contact name</Label><Input id="operator-name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} minLength={2} maxLength={80} required /></div>
            <div className="space-y-2">
              <Label htmlFor="operator-image">Photo (ImgBB)</Label>
              <Input id="operator-image-file" type="file" accept="image/*" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; try { const uploaded = await uploadImage(file); setProfile({ ...profile, image: uploaded.url }); success("Image uploaded."); } catch (caught) { showError(caught instanceof Error ? caught.message : "Could not upload image."); } finally { event.currentTarget.value = ""; } }} />
              <Input id="operator-image" type="url" maxLength={500} value={profile.image ?? ""} onChange={(event) => setProfile({ ...profile, image: event.target.value })} placeholder="or paste an image URL" />
            </div>
            <div className="space-y-2"><Label htmlFor="operator-farm">Farm name</Label><Input id="operator-farm" value={profile.farmName ?? ""} onChange={(event) => setProfile({ ...profile, farmName: event.target.value })} maxLength={120} /></div>
            <div className="space-y-2"><Label htmlFor="operator-phone">Phone</Label><Input id="operator-phone" value={profile.phone ?? ""} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} maxLength={30} /></div>
            <div className="space-y-2"><Label htmlFor="operator-district">District</Label><select id="operator-district" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={profile.district ?? ""} onChange={(event) => setProfile({ ...profile, district: event.target.value })}><option value="">Select district</option>{districtOptions.map((district) => <option key={district}>{district}</option>)}</select></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="operator-address">Farm address</Label><Input id="operator-address" value={profile.address ?? ""} onChange={(event) => setProfile({ ...profile, address: event.target.value })} maxLength={300} /></div>
            <div className="sm:col-span-2"><Button type="submit" disabled={savingProfile}>{savingProfile ? "Saving..." : "Save farm profile"}</Button></div>
          </form>
        </CardContent></Card>
      </section> : null}
    </div>
  );
}

function BatchOrderList({ data }: { data: BatchOrders }) {
  if (!data.orders.length) return <p className="mt-4 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">No orders have been placed for this batch.</p>;
  return (
    <div className="mt-4 overflow-x-auto rounded-lg border border-border/70">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-muted/40 text-xs text-muted-foreground"><tr><th className="px-3 py-2.5">Buyer</th><th className="px-3 py-2.5">Quantity</th><th className="px-3 py-2.5">Amount</th><th className="px-3 py-2.5">Delivery district</th><th className="px-3 py-2.5">Order</th><th className="px-3 py-2.5">Payment</th></tr></thead>
        <tbody>{data.orders.map((order: Order) => <tr key={order._id} className="border-t border-border/50"><td className="px-3 py-2.5">{order.buyerName}<span className="block text-xs text-muted-foreground">{order.buyerEmail}</span></td><td className="px-3 py-2.5">{order.quantityKg} kg</td><td className="px-3 py-2.5">{formatBdt(order.totalAmount)}</td><td className="px-3 py-2.5">{order.deliveryDistrict}</td><td className="px-3 py-2.5"><StatusBadge status={order.status} /></td><td className="px-3 py-2.5"><StatusBadge status={order.paymentStatus} /></td></tr>)}</tbody>
      </table>
      <p className="border-t border-border/50 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">{data.summary.totalOrders} orders · {data.summary.totalKgSold} kg sold · {formatBdt(data.summary.revenue)} paid revenue · {data.summary.kgLeft} kg left</p>
    </div>
  );
}
