import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { z } from "zod";
import DemoNotice from "@/app/kassa/DemoNotice";
import PaidConfirmation from "@/app/kassa/PaidConfirmation";
import { sql } from "@/lib/db";
import {
  guestOrderCookieName,
  hasGuestOrderAccess,
} from "@/lib/guest-order-access";
import type { OrderConfirmation, OrderContact } from "@/lib/order-types";
import { getCurrentUser } from "@/lib/supabase/server";
import "@/app/kassa/checkout.css";

import CheckPayment from "./CheckPayment";
import ClearConfirmationCart from "./ClearConfirmationCart";

const sessionIdSchema = z.string().regex(/^cs_(test|live)_[A-Za-z0-9]+$/);

type OrderRow = OrderContact & {
  orderNumber: string;
  userId: string | null;
  shippingOre: number;
  status: "paid" | "pending";
};

export default async function ConfirmationPage({
  searchParams,
}: PageProps<"/kassa/bekraftelse">) {
  const parsed = sessionIdSchema.safeParse((await searchParams).session_id);
  if (!parsed.success) notFound();
  const sessionId = parsed.data;

  const [order] = await sql<OrderRow[]>`
    select id::text as "orderNumber", user_id as "userId", status,
           shipping_ore as "shippingOre",
           contact_name as name, contact_email as email, contact_phone as phone,
           street_address as "streetAddress", postal_code as "postalCode", city
    from public.orders
    where stripe_session_id = ${sessionId} and status in ('pending', 'paid')
  `;
  if (!order) notFound();

  if (order.userId === null) {
    // A guest order opens only in the browser that started its payment.
    const cookieStore = await cookies();
    const token = cookieStore.get(guestOrderCookieName(order.orderNumber));
    if (!hasGuestOrderAccess(sessionId, token?.value)) notFound();
  } else {
    // A signed-in order opens only for its signed-in owner.
    const user = await getCurrentUser();
    if (order.userId !== user?.id) notFound();
  }

  if (order.status === "pending") {
    return (
      <main className="checkout-page">
        <ClearConfirmationCart />
        <section className="checkout-content checkout-confirmation checkout-pending">
          <h1>Det prasslar i kassan…</h1>
          <p>
            Stripe knaprar fortfarande på din betalning. Tryck på Uppdatera om
            en liten stund.
          </p>
          <CheckPayment />
          <DemoNotice />
          <a className="checkout-button" href={`?session_id=${sessionId}`}>
            Uppdatera
          </a>
        </section>
      </main>
    );
  }

  const items = await sql<OrderConfirmation["items"]>`
    select product_name as "productName", quantity, unit_price_ore as "unitPriceOre"
    from public.order_items where order_id = ${order.orderNumber} order by id
  `;
  const totalOre = items.reduce(
    (total, item) => total + item.quantity * item.unitPriceOre,
    order.shippingOre,
  );
  return (
    <main className="checkout-page">
      <ClearConfirmationCart />
      <PaidConfirmation
        confirmation={{
          orderNumber: order.orderNumber,
          shippingOre: order.shippingOre,
          contact: order,
          items,
          totalOre,
        }}
      />
    </main>
  );
}
