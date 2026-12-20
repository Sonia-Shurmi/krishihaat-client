import type { Metadata } from "next";
import { ProfileView } from "@/components/dashboard/profile-view";

export const metadata: Metadata = {
  title: "Your Profile",
  description: "Update your name, photo and contact details for your KrishiHaat account.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
