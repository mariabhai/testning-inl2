"use client";

import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripe = publishableKey?.startsWith("pk_test_")
  ? loadStripe(publishableKey)
  : null;

export default function StripePayment({
  clientSecret,
}: {
  clientSecret: string;
}) {
  if (!stripe) {
    return (
      <p role="alert">
        Betalningen är inte tillgänglig just nu. Försök igen om en stund.
      </p>
    );
  }
  return (
    <EmbeddedCheckoutProvider stripe={stripe} options={{ clientSecret }}>
      <EmbeddedCheckout />
    </EmbeddedCheckoutProvider>
  );
}
