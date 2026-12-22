"use client";

import { useCallback, useEffect, useState } from "react";
import { BarChart3, LoaderCircle, PencilLine, Plus, RefreshCw, ShieldCheck, Trash2, X } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/providers/toast-provider";
import {
  createCrop,
  deleteCrop,
  getAdminBatches,
  getAdminCrops,
  getAdminOverview,
  getAdminPayments,
  getAdminUsers,
  setOperatorVerification,
  updateCrop,
  uploadImage,
  type AdminOverview,
  type PaymentRecord,
} from "@/lib/api/dashboard";
import { CROP_CATEGORIES } from "@/lib/constants";
import { formatBdt, formatDate } from "@/lib/utils/format";
import type { AuthUser, OperatorVerificationStatus } from "@/types";
import type { Batch, Crop } from "@/types/marketplace";

type CropDraft = { name: string; category: Crop["category"]; season: string; description: string; image: string };
const emptyCropDraft: CropDraft = { name: "", category: CROP_CATEGORIES[0], season: "", description: "", image: "" };
const emptyOverview: AdminOverview = {
  totalUsers: 0,
  totalOperators: 0,
  pendingOperatorVerifications: 0,
  totalBatches: 0,
  totalRevenue: 0,
  validTransactions: 0,
  charts: { batchesByStatus: [], batchesByCategory: [] },
};

const getOperatorStatus = (user: AuthUser): OperatorVerificationStatus =>
  user.isVerified ? "approved" : user.verificationStatus ?? "pending";

function SummaryCard({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return <Card className="gap-0 border-border/70 bg-card/90 shadow-sm"><CardContent className="p-4 sm:p-5"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 font-serif text-2xl font-semibold text-foreground">{value}</p>{detail ? <p className="mt-1 text-xs text-muted-foreground">{detail}</p> : null}</CardContent></Card>;
}

export type AdminView = "all" | "overview" | "crops" | "users" | "batches" | "transactions";

export function AdminDashboard({ view = "all" }: { view?: AdminView }) {
  const { success, error: showError } = useToast();
  const [overview, setOverview] = useState<AdminOverview>(emptyOverview);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [allUsers, setAllUsers] = useState<AuthUser[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [cropDraft, setCropDraft] = useState<CropDraft>(emptyCropDraft);
  const [editingCropId, setEditingCropId] = useState<string | null>(null);
  const [confirmCropDelete, setConfirmCropDelete] = useState<string | null>(null);
  const [uploadingCropImage, setUploadingCropImage] = useState(false);
  const [confirmRejectUser, setConfirmRejectUser] = useState<string | null>(null);
  const [savingCrop, setSavingCrop] = useState(false);
  const [busyUser, setBusyUser] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<string>("");
  const [batchStatusFilter, setBatchStatusFilter] = useState<string>("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [nextOverview, nextUsers, nextAllUsers, nextCrops, nextBatches, nextPayments] = await Promise.all([
        getAdminOverview(),
        getAdminUsers(userRoleFilter || undefined),
        getAdminUsers(),
        getAdminCrops(),
        getAdminBatches(batchStatusFilter || undefined),
        getAdminPayments(paymentStatusFilter || undefined),
      ]);
      setOverview(nextOverview);
      setUsers(nextUsers);
      setAllUsers(nextAllUsers);
      setCrops(nextCrops);
      setBatches(nextBatches);
      setPayments(nextPayments);
    } catch (caught) {
      setLoadError(caught instanceof Error ? caught.message : "Could not load the admin console.");
    } finally {
      setLoading(false);
    }
  }, [batchStatusFilter, paymentStatusFilter, userRoleFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load, reloadKey]);

  const saveCrop = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingCrop(true);
    try {
      const data = {
        ...cropDraft,
        name: cropDraft.name.trim(),
        season: cropDraft.season.trim(),
        description: cropDraft.description.trim(),
        image: cropDraft.image.trim(),
      };
      if (editingCropId) {
        await updateCrop(editingCropId, data);
        success("Crop details updated.");
      } else {
        await createCrop(data);
        success("Crop added to the catalog.");
      }
      setCropDraft(emptyCropDraft);
      setEditingCropId(null);
      setReloadKey((value) => value + 1);
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not save this crop.");
    } finally {
      setSavingCrop(false);
    }
  };

  const toggleCrop = async (crop: Crop) => {
    try {
      await updateCrop(crop._id, { isActive: !crop.isActive });
      success(crop.isActive ? "Crop deactivated for new batches." : "Crop activated for new batches.");
      setReloadKey((value) => value + 1);
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not update crop status.");
    }
  };

  const removeCrop = async (id: string) => {
    try {
      await deleteCrop(id);
      success("Crop removed.");
      setConfirmCropDelete(null);
      setReloadKey((value) => value + 1);
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not delete this crop. It may be used by a batch.");
    }
  };

  const setVerification = async (user: AuthUser, status: OperatorVerificationStatus) => {
    setBusyUser(user.id);
    try {
      await setOperatorVerification(user.id, status);
      setConfirmRejectUser(null);
      success(
        status === "approved"
          ? `${user.name} has been approved.`
          : status === "rejected"
            ? `${user.name} has been rejected.`
            : `${user.name}'s verification was reset to pending.`,
      );
      setReloadKey((value) => value + 1);
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not update operator verification.");
    } finally {
      setBusyUser(null);
    }
  };

  if (loading) return <LoadingState label="Loading the admin console..." />;
  if (loadError) return <ErrorState message={loadError} onRetry={() => setReloadKey((value) => value + 1)} />;

  const visibleUsers = users.filter((user) => {
    const query = userSearch.trim().toLowerCase();
    return !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query);
  });
  const pendingOperators = allUsers.filter(
    (user) => user.role === "operator" && getOperatorStatus(user) === "pending",
  );
  const maxStatusCount = Math.max(1, ...overview.charts.batchesByStatus.map((row) => row.count));
  const maxCategoryCount = Math.max(1, ...overview.charts.batchesByCategory.map((row) => row.count));
  const show = (section: Exclude<AdminView, "all">) => view === "all" || view === section;

  return (
    <div className="space-y-7">
      {show("overview") ? <section id="overview" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Administration</p><h1 className="mt-2 font-serif text-3xl font-semibold text-foreground">Platform overview</h1><p className="mt-2 text-sm text-muted-foreground">Manage crop listings, operator verification, batches, and validated payments.</p></div>
          <Button variant="outline" size="sm" onClick={() => setReloadKey((value) => value + 1)}><RefreshCw data-icon="inline-start" />Refresh data</Button>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard label="Registered users" value={String(overview.totalUsers)} />
          <SummaryCard label="Farm operators" value={String(overview.totalOperators)} detail={`${overview.pendingOperatorVerifications} pending verification`} />
          <SummaryCard label="Harvest batches" value={String(overview.totalBatches)} />
          <SummaryCard label="Validated revenue" value={formatBdt(overview.totalRevenue)} />
          <SummaryCard label="Valid transactions" value={String(overview.validTransactions)} />
          <SummaryCard label="Crop catalog" value={String(crops.length)} />
        </div>

        <Card className="mt-4 gap-0 border-border/70 bg-card/90 shadow-sm">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center gap-2"><BarChart3 className="size-5 text-primary" /><h2 className="font-serif text-xl font-semibold text-foreground">Batch overview</h2></div>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <ChartBars title="By status" rows={overview.charts.batchesByStatus.map((row) => ({ label: row.status, count: row.count }))} max={maxStatusCount} />
              <ChartBars title="By crop category" rows={overview.charts.batchesByCategory.map((row) => ({ label: row.category, count: row.count }))} max={maxCategoryCount} />
            </div>
          </CardContent>
        </Card>
      </section> : null}

      {(view === "all" || view === "users") ? <section id="operator-applications" className="scroll-mt-24 space-y-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-foreground">Operator applications</h2>
          <p className="mt-1 text-sm text-muted-foreground">Review farm and contact details before approving or rejecting an application. Rejected operators remain unable to manage batches.</p>
        </div>
        {pendingOperators.length ? (
          <div className="overflow-x-auto rounded-xl border border-border/70 bg-card/90">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Operator</th>
                  <th className="px-4 py-3">Farm</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">District and address</th>
                  <th className="px-4 py-3">Applied</th>
                  <th className="px-4 py-3">Decision</th>
                </tr>
              </thead>
              <tbody>
                {pendingOperators.map((user) => (
                  <tr key={user.id} className="border-b border-border/50 last:border-0">
                    <td className="px-4 py-3">
                      <span className="font-medium">{user.name}</span>
                      <span className="block text-xs text-muted-foreground">{user.email}</span>
                    </td>
                    <td className="px-4 py-3">{user.farmName || "—"}</td>
                    <td className="px-4 py-3">{user.phone || "—"}</td>
                    <td className="px-4 py-3">
                      <span>{user.district || "—"}</span>
                      <span className="block max-w-56 text-xs text-muted-foreground">{user.address || "No address provided"}</span>
                    </td>
                    <td className="px-4 py-3">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">
                      {confirmRejectUser === user.id ? (
                        <div className="min-w-52 space-y-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3">
                          <p className="text-xs text-destructive">Reject this application? The account will remain but stay unverified.</p>
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" variant="outline" onClick={() => setConfirmRejectUser(null)}>Cancel</Button>
                            <Button size="sm" variant="destructive" disabled={busyUser === user.id} onClick={() => void setVerification(user, "rejected")}>Confirm rejection</Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <Button size="sm" disabled={busyUser === user.id} onClick={() => void setVerification(user, "approved")}>
                            {busyUser === user.id ? "Saving..." : <><ShieldCheck data-icon="inline-start" />Approve</>}
                          </Button>
                          <Button size="sm" variant="destructive" disabled={busyUser === user.id} onClick={() => setConfirmRejectUser(user.id)}>Reject</Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No pending operator applications" description="New applications will appear here for review." />
        )}
      </section> : null}

      {show("crops") ? <section id="crops" className="scroll-mt-24 space-y-4">
        <div><h2 className="font-serif text-2xl font-semibold text-foreground">Crop catalog</h2><p className="mt-1 text-sm text-muted-foreground">Only active crops can be selected for new batches. Crops used by batches cannot be deleted.</p></div>
        <Card className="gap-0 border-border/70 bg-card/90 shadow-sm"><CardContent className="p-4 sm:p-5">
          <h3 className="font-semibold text-foreground">{editingCropId ? "Edit crop" : "Add a crop"}</h3>
          <form className="mt-3 grid gap-3 sm:grid-cols-2" onSubmit={(event) => void saveCrop(event)}>
            <div className="space-y-2"><Label htmlFor="crop-name">Name</Label><Input id="crop-name" minLength={2} maxLength={80} required value={cropDraft.name} onChange={(event) => setCropDraft({ ...cropDraft, name: event.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="crop-category">Category</Label><select id="crop-category" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={cropDraft.category} onChange={(event) => setCropDraft({ ...cropDraft, category: event.target.value as Crop["category"] })}>{CROP_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div>
            <div className="space-y-2"><Label htmlFor="crop-season">Season</Label><Input id="crop-season" minLength={2} maxLength={60} required value={cropDraft.season} onChange={(event) => setCropDraft({ ...cropDraft, season: event.target.value })} /></div>
            <div className="space-y-2">
              <Label htmlFor="crop-image">Crop image (ImgBB)</Label>
              <Input id="crop-image-file" type="file" accept="image/*" disabled={uploadingCropImage} onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; setUploadingCropImage(true); try { const uploaded = await uploadImage(file); setCropDraft((prev) => ({ ...prev, image: uploaded.url })); success("Image uploaded."); } catch (caught) { showError(caught instanceof Error ? caught.message : "Could not upload image."); } finally { setUploadingCropImage(false); event.currentTarget.value = ""; } }} />
              <Input id="crop-image" type="url" maxLength={500} value={cropDraft.image} onChange={(event) => setCropDraft({ ...cropDraft, image: event.target.value })} placeholder="or paste an image URL" />
              <p className="text-xs text-muted-foreground">{uploadingCropImage ? "Uploading image..." : "Upload a crop image to ImgBB, or paste a URL."}</p>
            </div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="crop-description">Description</Label><textarea id="crop-description" className="min-h-20 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" minLength={10} maxLength={1000} required value={cropDraft.description} onChange={(event) => setCropDraft({ ...cropDraft, description: event.target.value })} /></div>
            <div className="flex flex-wrap gap-2 sm:col-span-2"><Button type="submit" disabled={savingCrop}>{savingCrop ? <LoaderCircle className="animate-spin" data-icon="inline-start" /> : <Plus data-icon="inline-start" />}{editingCropId ? "Save crop" : "Add crop"}</Button>{editingCropId ? <Button type="button" variant="outline" onClick={() => { setEditingCropId(null); setCropDraft(emptyCropDraft); }}><X data-icon="inline-start" />Cancel</Button> : null}</div>
          </form>
        </CardContent></Card>
        <div className="grid gap-3 md:grid-cols-2">
          {crops.map((crop) => (
            <Card key={crop._id} className="gap-0 border-border/70 bg-card/90 shadow-sm"><CardContent className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><div className="flex items-center gap-2"><h3 className="font-semibold text-foreground">{crop.name}</h3><StatusBadge status={crop.isActive ? "active" : "unverified"} /></div><p className="mt-1 text-xs text-muted-foreground">{crop.category} · {crop.season}</p><p className="mt-2 text-sm text-muted-foreground">{crop.description}</p></div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => { setEditingCropId(crop._id); setCropDraft({ name: crop.name, category: crop.category, season: crop.season, description: crop.description, image: crop.image ?? "" }); }}><PencilLine data-icon="inline-start" />Edit</Button>
                  <Button size="sm" variant="outline" onClick={() => void toggleCrop(crop)}>{crop.isActive ? "Deactivate" : "Activate"}</Button>
                  <Button size="sm" variant="destructive" onClick={() => setConfirmCropDelete(confirmCropDelete === crop._id ? null : crop._id)}><Trash2 data-icon="inline-start" />Delete</Button>
                </div>
              </div>
              {confirmCropDelete === crop._id ? <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm"><span className="mr-auto text-destructive">Delete this crop? Existing batch references prevent deletion.</span><Button size="sm" variant="outline" onClick={() => setConfirmCropDelete(null)}>Cancel</Button><Button size="sm" variant="destructive" onClick={() => void removeCrop(crop._id)}>Confirm</Button></div> : null}
            </CardContent></Card>
          ))}
          {!crops.length ? <EmptyState title="No crops configured" description="Add a crop so operators can create harvest batches." /> : null}
        </div>
      </section> : null}

      {(view === "all" || view === "users") ? <section id="users" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="font-serif text-2xl font-semibold text-foreground">Users and operators</h2><p className="mt-1 text-sm text-muted-foreground">Review application decisions and account roles. Pending applications can be reviewed above.</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <select className="h-9 rounded-lg border border-input bg-background px-3 text-sm" aria-label="Filter users by role" value={userRoleFilter} onChange={(event) => setUserRoleFilter(event.target.value)}>
              <option value="">All roles</option>
              <option value="user">Buyer</option>
              <option value="operator">Operator</option>
              <option value="admin">Admin</option>
            </select>
            <Input className="max-w-sm" value={userSearch} onChange={(event) => setUserSearch(event.target.value)} placeholder="Search name or email" aria-label="Search users" />
          </div>
        </div>
        <div className="overflow-x-auto rounded-xl border border-border/70 bg-card/90">
          {visibleUsers.length ? <table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground"><tr><th className="px-4 py-3">Account</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">District</th><th className="px-4 py-3">Verification</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{visibleUsers.map((user) => {
            const status = user.role === "operator" ? getOperatorStatus(user) : null;
            return <tr key={user.id} className="border-b border-border/50 last:border-0"><td className="px-4 py-3"><span className="font-medium">{user.name}</span><span className="block text-xs text-muted-foreground">{user.email}</span></td><td className="px-4 py-3 capitalize">{user.role}</td><td className="px-4 py-3">{user.district || "—"}</td><td className="px-4 py-3">{status ? <StatusBadge status={status} /> : "—"}</td><td className="px-4 py-3">{status === "approved" ? <Button size="sm" variant="outline" disabled={busyUser === user.id} onClick={() => void setVerification(user, "pending")}>{busyUser === user.id ? "Saving..." : "Revoke"}</Button> : status === "pending" ? <span className="text-xs text-muted-foreground">Review above</span> : status === "rejected" ? <span className="text-xs text-muted-foreground">Rejected</span> : "—"}</td></tr>;
          })}</tbody></table> : <p className="p-5 text-sm text-muted-foreground">No accounts match your search.</p>}
        </div>
      </section> : null}

      {show("batches") ? <section id="batches" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="font-serif text-2xl font-semibold text-foreground">All harvest batches</h2><p className="mt-1 text-sm text-muted-foreground">Read-only oversight of public and completed batch listings.</p></div>
          <select className="h-9 rounded-lg border border-input bg-background px-3 text-sm" aria-label="Filter batches by status" value={batchStatusFilter} onChange={(event) => setBatchStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="dispatched">Dispatched</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="overflow-x-auto rounded-xl border border-border/70 bg-card/90">
          {batches.length ? <table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground"><tr><th className="px-4 py-3">Batch</th><th className="px-4 py-3">Farm</th><th className="px-4 py-3">District</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Harvest</th><th className="px-4 py-3">Status</th></tr></thead><tbody>{batches.map((batch) => <tr key={batch._id} className="border-b border-border/50 last:border-0"><td className="px-4 py-3"><span className="font-medium">{batch.title}</span><span className="block text-xs text-muted-foreground">{batch.cropName}</span></td><td className="px-4 py-3">{batch.farmName}</td><td className="px-4 py-3">{batch.district}</td><td className="px-4 py-3">{batch.availableKg}/{batch.totalKg} kg</td><td className="px-4 py-3">{formatDate(batch.harvestDate)}</td><td className="px-4 py-3"><StatusBadge status={batch.status} /></td></tr>)}</tbody></table> : <p className="p-5 text-sm text-muted-foreground">No batches have been published.</p>}
        </div>
      </section> : null}

      {(view === "all" || view === "transactions") ? <section id="payments" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="font-serif text-2xl font-semibold text-foreground">Payment records</h2><p className="mt-1 text-sm text-muted-foreground">Revenue totals include only validated payment records.</p></div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-foreground">Valid revenue: {formatBdt(overview.totalRevenue)}</span>
            <select className="h-9 rounded-lg border border-input bg-background px-3 text-sm" aria-label="Filter transactions by status" value={paymentStatusFilter} onChange={(event) => setPaymentStatusFilter(event.target.value)}>
              <option value="">All statuses</option>
              <option value="VALID">Valid</option>
              <option value="FAILED">Failed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto rounded-xl border border-border/70 bg-card/90">
          {payments.length ? <table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b border-border/70 bg-muted/40 text-xs text-muted-foreground"><tr><th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Crop</th><th className="px-4 py-3">Provider</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th></tr></thead><tbody>{payments.map((payment) => {
            const demoOnly = payment.demoOnly || payment.tranId.startsWith("KH-SEED-");
            return <tr key={payment._id} className="border-b border-border/50 last:border-0"><td className="px-4 py-3 font-mono text-xs">{payment.tranId}</td><td className="px-4 py-3">{payment.buyerEmail}</td><td className="px-4 py-3">{payment.cropName}</td><td className="px-4 py-3 capitalize">{payment.provider}{demoOnly ? <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900" aria-label="Synthetic demo payment; not gateway verified">DEMO ONLY</span> : null}</td><td className="px-4 py-3">{formatBdt(payment.amount)}</td><td className="px-4 py-3"><StatusBadge status={payment.status} /></td></tr>;
          })}</tbody></table> : <p className="p-5 text-sm text-muted-foreground">No payment attempts have been recorded.</p>}
        </div>
      </section> : null}
    </div>
  );
}

function ChartBars({ title, rows, max }: { title: string; rows: { label: string; count: number }[]; max: number }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <div className="mt-3 space-y-2">
        {rows.length ? rows.map((row) => <div key={row.label} className="grid grid-cols-[110px_minmax(0,1fr)_36px] items-center gap-2 text-xs"><span className="truncate text-muted-foreground">{row.label}</span><div className="h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(3, (row.count / max) * 100)}%` }} /></div><span className="text-right font-medium text-foreground">{row.count}</span></div>) : <p className="text-xs text-muted-foreground">No batch data yet.</p>}
      </div>
    </div>
  );
}
