import { Quote, Star } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Card, CardContent } from "@/components/ui/card";

// Editorial site content, not marketplace business data.
const testimonials = [
  {
    quote: "I could see exactly which farm the mango batch came from and when it would be harvested. The pre-order felt clear and fair.",
    name: "Nusrat A.",
    role: "Home buyer, Dhaka",
  },
  {
    quote: "Listing our winter tomato batch took minutes. Orders, stock, and dispatch status stay in one place instead of a messy chat thread.",
    name: "Rahim Agro",
    role: "Verified operator, Rajshahi",
  },
  {
    quote: "The quantity rules and server-calculated total gave me confidence. No surprise charges at the last step.",
    name: "Tanvir H.",
    role: "Repeat buyer, Chattogram",
  },
];

export function Testimonials() {
  return (
    <section className="border-y border-border/60 bg-secondary/45 py-14 sm:py-18">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">Community notes</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
            Built around trust, not just transactions
          </h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <Card key={item.name} className="gap-0 border-border/70 bg-card/90 shadow-sm">
              <CardContent className="flex h-full flex-col p-6">
                <Quote className="size-7 text-primary/30" />
                <div className="mt-4 flex gap-0.5 text-harvest" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3.5 fill-current" />)}
                </div>
                <p className="mt-4 flex-1 text-sm leading-7 text-foreground/85">“{item.quote}”</p>
                <div className="mt-5 border-t border-border/60 pt-4">
                  <p className="font-semibold text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.role}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
