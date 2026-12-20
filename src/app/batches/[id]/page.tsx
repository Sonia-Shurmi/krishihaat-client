import type { Metadata } from "next";
import { HarvestDetailView } from "@/components/marketplace/harvest-detail-view";

export const metadata: Metadata = {
  title: "Harvest Batch Details",
  description: "View farm, stock, price, and harvest details before placing an order.",
};

export default async function BatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <HarvestDetailView id={id} />;
}
