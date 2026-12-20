import { CheckoutView } from "@/components/marketplace/checkout-view";

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CheckoutView id={id} />;
}
