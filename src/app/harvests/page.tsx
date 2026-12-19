import type { Metadata } from "next";
import { Suspense } from "react";
import { HarvestsView } from "@/components/marketplace/harvests-view";
import { Container } from "@/components/layout/container";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Explore Harvests",
  description: "Search open farm-to-home harvest batches by crop, district, price, and harvest date.",
};

export default function HarvestsPage() {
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
