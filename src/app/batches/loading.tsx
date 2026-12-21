import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/layout/container";

export default function Loading() {
  return (
    <main>
      <Container className="py-10 space-y-6">
        <div className="space-y-2"><Skeleton className="h-10 w-64" /><Skeleton className="h-4 w-full max-w-lg" /></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-2xl" />)}
        </div>
      </Container>
    </main>
  );
}
