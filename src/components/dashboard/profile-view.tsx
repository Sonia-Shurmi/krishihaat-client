"use client";

import { useEffect, useState } from "react";
import { PencilLine } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { getMyProfile, updateProfile, uploadImage } from "@/lib/api/dashboard";
import { BANGLADESH_DISTRICTS } from "@/lib/constants";
import type { AuthUser } from "@/types";

/** Shared profile page for buyers, operators and admins. */
export function ProfileView() {
  const { user, refresh } = useAuth();
  const { success, error: showError } = useToast();
  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let active = true;
    getMyProfile()
      .then((next) => {
        if (active) setProfile(next);
      })
      .catch((caught) => {
        if (active) setLoadError(caught instanceof Error ? caught.message : "Could not load your profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleImageFile = async (file: File) => {
    setUploadingImage(true);
    try {
      const uploaded = await uploadImage(file);
      setProfile((prev) => (prev ? { ...prev, image: uploaded.url } : prev));
      success("Image uploaded.");
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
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
      // Refresh the shared auth state so the navbar and dashboards show the new name/photo immediately.
      await refresh();
      success("Profile updated.");
    } catch (caught) {
      showError(caught instanceof Error ? caught.message : "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading your profile..." />;
  if (loadError) return <ErrorState message={loadError} />;
  if (!profile) return null;

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3">
        <span className="rounded-xl bg-primary/10 p-2.5 text-primary"><PencilLine className="size-5" /></span>
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Account settings</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-foreground">Your profile</h1>
          <p className="mt-1 text-sm text-muted-foreground">These details are used across KrishiHaat. Email and role cannot be changed here.</p>
        </div>
      </div>

      <Card className="gap-0 border-border/70 bg-card/90 shadow-sm">
        <CardContent className="p-4 sm:p-6">
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => void save(event)}>
            <div className="space-y-2"><Label htmlFor="profile-name">Name</Label><Input id="profile-name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} minLength={2} maxLength={80} required /></div>
            <div className="space-y-2">
              <Label htmlFor="profile-image">Photo (ImgBB)</Label>
              <Input id="profile-image-file" type="file" accept="image/*" disabled={uploadingImage} onChange={(event) => { const file = event.target.files?.[0]; if (file) void handleImageFile(file); event.currentTarget.value = ""; }} />
              <Input id="profile-image" type="url" maxLength={500} value={profile.image ?? ""} onChange={(event) => setProfile({ ...profile, image: event.target.value })} placeholder="or paste an image URL" />
              <p className="text-xs text-muted-foreground">{uploadingImage ? "Uploading image..." : "Upload a photo to ImgBB, or paste a URL."}</p>
            </div>
            <div className="space-y-2"><Label htmlFor="profile-email">Email</Label><Input id="profile-email" value={profile.email} readOnly disabled className="bg-muted" /></div>
            <div className="space-y-2"><Label htmlFor="profile-role">Role</Label><Input id="profile-role" value={user?.role ?? profile.role} readOnly disabled className="capitalize bg-muted" /></div>
            <div className="space-y-2"><Label htmlFor="profile-phone">Phone</Label><Input id="profile-phone" value={profile.phone ?? ""} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} maxLength={30} /></div>
            <div className="space-y-2"><Label htmlFor="profile-district">District</Label><select id="profile-district" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm" value={profile.district ?? ""} onChange={(event) => setProfile({ ...profile, district: event.target.value })}><option value="">Select district</option>{BANGLADESH_DISTRICTS.map((district) => <option key={district}>{district}</option>)}</select></div>
            <div className="space-y-2 sm:col-span-2"><Label htmlFor="profile-address">Address</Label><Input id="profile-address" value={profile.address ?? ""} onChange={(event) => setProfile({ ...profile, address: event.target.value })} maxLength={300} /></div>
            {profile.role === "operator" ? (
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="profile-farm">Farm name</Label><Input id="profile-farm" value={profile.farmName ?? ""} onChange={(event) => setProfile({ ...profile, farmName: event.target.value })} maxLength={120} /></div>
            ) : null}
            <div className="flex items-center gap-3 sm:col-span-2">
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save profile"}</Button>
              <span className="text-xs text-muted-foreground">Changes are saved on the server and apply immediately.</span>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
