import { Container } from "@/components/layout/container";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
  compact?: boolean;
};

export function PageHeader({ eyebrow, title, description, actions, className, compact = false }: PageHeaderProps) {
  return (
    <div className={cn("border-b border-border/60 bg-[linear-gradient(180deg,color-mix(in_oklch,var(--secondary)_70%,white)_0%,var(--background)_100%)]", className)}>
      <Container className={cn("py-10 sm:py-14", compact && "py-8 sm:py-10")}>
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            {eyebrow ? (
              <p className="mb-3 inline-flex items-center rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h1>
            {description ? <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-3">{actions}</div> : null}
        </div>
      </Container>
    </div>
  );
}
