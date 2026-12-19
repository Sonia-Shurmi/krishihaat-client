import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MarketplaceCta({
  title = "Ready to reserve the next harvest?",
  description = "Explore open batches from verified farm operators and pre-order only what you need.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-primary/15 bg-[linear-gradient(135deg,color-mix(in_oklch,var(--primary)_92%,black)_0%,var(--primary)_55%,color-mix(in_oklch,var(--harvest)_55%,var(--primary))_100%)] px-6 py-12 text-center text-primary-foreground shadow-sm sm:px-12">
          <div className="absolute -top-16 -right-16 size-64 rounded-full border border-white/15" />
          <div className="absolute -bottom-24 -left-10 size-72 rounded-full border border-white/10" />
          <Sprout className="mx-auto size-8 opacity-90" />
          <h2 className="mt-4 font-serif text-3xl font-semibold text-balance sm:text-4xl">{title}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-primary-foreground/85 sm:text-base">{description}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button nativeButton={false} render={<Link href="/harvests" />} variant="secondary" size="lg">
              Browse harvests
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/register" />}
              size="lg"
              className="border border-white/30 bg-white/10 text-primary-foreground hover:bg-white/20"
            >
              Join KrishiHaat
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
