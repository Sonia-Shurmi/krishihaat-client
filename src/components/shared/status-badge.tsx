import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Props = {
  status: string;
  className?: string;
};

const styles: Record<string, string> = {
  open: "bg-emerald-100 text-emerald-800 border-emerald-200",
  sold_out: "bg-red-100 text-red-800 border-red-200",
  active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  confirmed: "bg-sky-100 text-sky-800 border-sky-200",
  dispatched: "bg-amber-100 text-amber-900 border-amber-200",
  delivered: "bg-primary/10 text-primary border-primary/20",
  cancelled: "bg-stone-200 text-stone-700 border-stone-300",
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
  failed: "bg-red-100 text-red-800 border-red-200",
  paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
  unpaid: "bg-stone-200 text-stone-700 border-stone-300",
  refund_pending: "bg-orange-100 text-orange-900 border-orange-200",
  valid: "bg-emerald-100 text-emerald-800 border-emerald-200",
  verified: "bg-emerald-100 text-emerald-800 border-emerald-200",
  unverified: "bg-amber-100 text-amber-900 border-amber-200",
};

const label = (status: string) =>
  status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export function StatusBadge({ status, className }: Props) {
  const key = status.toLowerCase();
  return (
    <Badge
      variant="outline"
      className={cn("rounded-full px-2.5 py-0.5 font-medium", styles[key] || "bg-secondary text-secondary-foreground", className)}
    >
      {label(status)}
    </Badge>
  );
}
