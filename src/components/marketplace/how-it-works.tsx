import { BadgeCheck, ClipboardCheck, ShoppingBasket, Truck } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const steps = [
  {
    icon: ShoppingBasket,
    number: "01",
    title: "Choose a harvest",
    text: "Browse live batches with real crop, farm, quantity, harvest date, and price information.",
  },
  {
    icon: ClipboardCheck,
    number: "02",
    title: "Reserve your quantity",
    text: "Select a whole-number quantity that meets the batch minimum. The total is calculated on the server.",
  },
  {
    icon: BadgeCheck,
    number: "03",
    title: "Pay securely",
    text: "Complete payment through the gateway. Stock is reduced only after the payment is validated.",
  },
  {
    icon: Truck,
    number: "04",
    title: "Follow the journey",
    text: "The operator moves the batch from open to dispatched and delivered; your order follows along.",
  },
];

export function HowItWorks({ className }: { className?: string }) {
  return (
    <section className={cn("py-14 sm:py-18", className)}>
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">How it works</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
            From field to doorstep in four clear steps
          </h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
            KrishiHaat keeps the pre-order simple and transparent for both buyers and farm operators.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <Card key={step.number} className="relative gap-0 overflow-hidden border-border/70 bg-card/80 shadow-sm">
              <CardContent className="p-6">
                <span className="absolute top-4 right-5 font-serif text-4xl font-semibold text-primary/10">{step.number}</span>
                <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <step.icon className="size-5" />
                </div>
                <h3 className="mt-5 font-serif text-xl font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
