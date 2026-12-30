import "server-only";
import Stripe from "stripe";

type PaymentLine = {
  productName: string;
  unitPriceOre: number;
  quantity: number;
};

export async function startPayment(
  orderNumber: string,
  lines: PaymentLine[],
  shippingOre: number,
  email: string,
  origin: string,
) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key?.startsWith("sk_test_")) throw new Error("Stripe test key missing");

  const stripe = new Stripe(key, { timeout: 5000, maxNetworkRetries: 0 });
  const session = await stripe.checkout.sessions.create({
    ui_mode: "embedded_page",
    mode: "payment",
    allowed_payment_method_types: ["card"],
    locale: "sv",
    customer_email: email,
    client_reference_id: orderNumber,
    return_url: `${origin}/kassa/bekraftelse?session_id={CHECKOUT_SESSION_ID}`,
    redirect_on_completion: "always",
    expires_at: Math.floor(Date.now() / 1000) + 1805,
    line_items: [
      ...lines.map((line) => ({
        price_data: {
          currency: "sek",
          product_data: { name: line.productName },
          unit_amount: line.unitPriceOre,
        },
        quantity: line.quantity,
      })),
      ...(shippingOre
        ? [
            {
              price_data: {
                currency: "sek",
                product_data: { name: "Frakt" },
                unit_amount: shippingOre,
              },
              quantity: 1,
            },
          ]
        : []),
    ],
  });

  if (!session.client_secret) throw new Error("Stripe client secret missing");
  return { sessionId: session.id, clientSecret: session.client_secret };
}

export function verifyWebhookEvent(body: string, signature: string) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("Stripe webhook secret missing");

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "sk_test_unused");
  return stripe.webhooks.constructEvent(body, signature, secret);
}
