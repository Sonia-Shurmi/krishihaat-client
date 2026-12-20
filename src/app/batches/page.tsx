import type { Metadata } from "next";
import { Suspense } from "react";
import { HarvestsView } from "@/components/marketplace/harvests-view";
import { Container } from "@/components/layout/container";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Browse Harvest Batches",
  description: "Search and filter live harvest batches from farms across Bangladesh.",
};

export default function BatchesPage() {
  return (
    <Suspense
      fallback={
        <main>
          <Container className="py-10">
            <LoadingState label="Preparing the marketplace..." />
          </Container>
        </main>
      }
    >
      <HarvestsView />
    </Suspense>
  );
}
