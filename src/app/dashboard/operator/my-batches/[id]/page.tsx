import type { Metadata } from "next";
import { OperatorDashboard } from "@/components/dashboard/operator-dashboard";

export const metadata: Metadata = {
  title: "Batch Details and Orders",
  description: "Review stock, fulfillment status, and buyer orders for one of your harvest batches.",
};

export default async function OperatorBatchDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OperatorDashboard view="my-batches" focusBatchId={id} />;
}
