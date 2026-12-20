import type { PaymentProvider } from "@/types";

export const isTrustedGatewayUrl = (value: string, provider: PaymentProvider): boolean => {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    return provider === "stripe"
      ? url.hostname === "checkout.stripe.com"
      : url.hostname === "sandbox.sslcommerz.com" || url.hostname === "securepay.sslcommerz.com";
  } catch {
    return false;
  }
};

export const redirectToPaymentGateway = (url: string, provider: PaymentProvider): void => {
  if (!isTrustedGatewayUrl(url, provider)) {
    throw new Error("The payment service returned an untrusted destination. Please contact support.");
  }
  window.location.assign(url);
};
