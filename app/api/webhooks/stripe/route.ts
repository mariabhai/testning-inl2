import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { verifyWebhookEvent } from "@/lib/integrations/payment";
import { sendOrderConfirmation } from "@/lib/send-order-confirmation";
import { syncProductStock } from "@/lib/sync-product-stock";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const signature = request.headers.get("Stripe-Signature");
  if (!signature) {
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400, headers },
    );
  }

  let event: ReturnType<typeof verifyWebhookEvent>;
  try {
    event = verifyWebhookEvent(await request.text(), signature);
  } catch {
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400, headers },
    );
  }

  if (
    event.type !== "checkout.session.completed" &&
    event.type !== "checkout.session.expired"
  ) {
    return NextResponse.json({ received: true }, { headers });
  }

  const sessionId = event.data.object.id;
  try {
    const paid = await sql.begin(async (transaction) => {
      const [order] = await transaction<
        { id: string; status: string; shippingOre: number }[]
      >`
        select id::text, status, shipping_ore as "shippingOre" from public.orders
        where stripe_session_id = ${sessionId} for update
      `;
      if (!order || order.status !== "pending") return null;

      if (event.type === "checkout.session.expired") {
        await transaction`
          update public.orders set status = 'cancelled' where id = ${order.id}
        `;
        return null;
      }

      const items = await transaction<
        { productId: string; quantity: number; unitPriceOre: number }[]
      >`
        select product_id::text as "productId", quantity,
               unit_price_ore as "unitPriceOre"
        from public.order_items where order_id = ${order.id}
      `;
      const totalOre = items.reduce(
        (total, item) => total + item.unitPriceOre * item.quantity,
        order.shippingOre,
      );
      const session = event.data.object;
      if (
        session.payment_status !== "paid" ||
        session.currency !== "sek" ||
        session.amount_total !== totalOre
      ) {
        console.error("Stripe payment did not match order", order.id);
        return null;
      }
      for (const item of items) {
        const updated = await transaction`
          update public.products set stock = stock - ${item.quantity}
          where id = ${item.productId} and stock >= ${item.quantity}
          returning id
        `;
        if (!updated.length) throw new Error("Could not lower product stock");
      }
      await transaction`
        update public.orders set status = 'paid' where id = ${order.id}
      `;
      return {
        orderId: order.id,
        productIds: items.map((item) => item.productId),
      };
    });

    if (paid) {
      try {
        await sendOrderConfirmation(paid.orderId);
      } catch (error) {
        console.error("Order confirmation failed", error);
      }
      try {
        await syncProductStock(paid.productIds);
      } catch (error) {
        console.error("Product stock sync failed", error);
      }
    }
    return NextResponse.json({ received: true }, { headers });
  } catch (error) {
    console.error("Stripe webhook failed", error);
    return NextResponse.json(
      { error: "Could not update order" },
      { status: 500, headers },
    );
  }
}
