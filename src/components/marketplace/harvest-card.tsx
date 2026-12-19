import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Package, Weight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { HarvestImage } from "@/components/marketplace/harvest-image";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatBdt, formatDate } from "@/lib/utils/format";
import type { Batch } from "@/types/marketplace";

export function HarvestCard({ batch }: { batch: Batch }) {
  const isSoldOut = batch.availableKg <= 0;

  return (
    <Card className="group gap-0 overflow-hidden border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden">
        <HarvestImage src={batch.image} alt={batch.title} />
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <Badge className="rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur">{batch.category}</Badge>
          <StatusBadge status={isSoldOut ? "sold_out" : batch.status} className="shadow-sm" />
        </div>
      </div>

      <CardHeader className="gap-1 px-5 pt-5">
        <CardTitle className="text-lg leading-snug">
          <Link href={`/harvests/${batch._id}`} className="transition-colors hover:text-primary">
            {batch.title}
          </Link>
        </CardTitle>
        <p className="text-xs font-medium text-muted-foreground">
          {batch.farmName} · {batch.district}
        </p>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4 px-5 pb-5">
        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{batch.description}</p>
        <div className="mt-auto grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Weight className="size-3.5 text-primary" />{batch.availableKg} kg left</span>
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5 text-primary" />{formatDate(batch.harvestDate)}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-primary" />{batch.district}</span>
          <span className="inline-flex items-center gap-1.5"><Package className="size-3.5 text-primary" />Min {batch.minOrderKg} kg</span>
        </div>
        <div className="flex items-end justify-between border-t border-border/60 pt-3">
          <div>
            <p className="text-xs text-muted-foreground">Price per kg</p>
            <p className="font-serif text-xl font-semibold text-foreground">{formatBdt(batch.pricePerKg)}</p>
          </div>
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/harvests/${batch._id}`} />}>
            View details
            <ArrowUpRight data-icon="inline-end" />
          </Button>
        </div>
      </CardContent>
      <CardFooter className="hidden" />
    </Card>
  );
}
