import Link from "next/link";
import { ArrowLeft, Leaf } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center">
      <Container className="py-20 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Leaf className="size-7" />
        </span>
        <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-primary uppercase">404 · Page not found</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-foreground sm:text-5xl">This path has no harvest.</h1>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground">
          The page may have moved, or the link may be incorrect. Browse current batches or return to the KrishiHaat home page.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button nativeButton={false} render={<Link href="/batches" />}>Browse batches</Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/" />}>
            <ArrowLeft data-icon="inline-start" />Home
          </Button>
        </div>
      </Container>
    </main>
  );
}
