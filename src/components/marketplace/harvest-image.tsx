"use client";

import { useState } from "react";
import { Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  src?: string;
  alt: string;
  className?: string;
};

export function HarvestImage({ src, alt, className }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,color-mix(in_oklch,var(--primary)_18%,var(--secondary)),color-mix(in_oklch,var(--harvest)_22%,var(--background)))] text-primary/70",
          className,
        )}
        role="img"
        aria-label={`${alt} placeholder`}
      >
        <Sprout className="size-12" />
      </div>
    );
  }

  return (
    // Plain img avoids requiring remote image host configuration for backend-provided URLs.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover transition-transform duration-500 group-hover:scale-105", className)}
    />
  );
}
