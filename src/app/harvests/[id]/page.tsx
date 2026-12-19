import type { Metadata } from "next";
import { HarvestDetailView } from "@/components/marketplace/harvest-detail-view";

export const metadata: Metadata = {
  title: "Harvest Details",
  description: "View live crop, farm, pricing, availability, and harvest information for a KrishiHaat batch.",
};

export default async function HarvestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <HarvestDetailView id={id} />;
}
