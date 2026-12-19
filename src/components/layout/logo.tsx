import Link from "next/link";
import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="KrishiHaat home">
      <span className="flex size-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm ring-1 ring-primary/20 transition-transform duration-200 group-hover:-translate-y-0.5">
        <Sprout className="size-5" />
      </span>
      <span className={cn("leading-none", compact && "sr-only sm:not-sr-only")}>
        <span className="block font-serif text-xl font-semibold tracking-tight text-foreground">
          Krishi<span className="text-primary">Haat</span>
        </span>
        <span className="mt-0.5 block text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Farm to home
        </span>
      </span>
    </Link>
  );
}
