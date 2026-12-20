import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import { LoadingState } from "@/components/shared/loading-state";
import { PaymentResultView } from "@/components/marketplace/payment-result-view";

const statuses = ["success", "fail", "cancel"] as const;
type ResultStatus = (typeof statuses)[number];

export default async function PaymentResultPage({ params }: { params: Promise<{ status: string }> }) {
  const { status } = await params;
  const safeStatus: ResultStatus = statuses.includes(status as ResultStatus) ? status as ResultStatus : "fail";
  return (
    <Suspense fallback={<Container className="py-12"><LoadingState label="Verifying payment..." /></Container>}>
      <PaymentResultView status={safeStatus} />
    </Suspense>
  );
}
