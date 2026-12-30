import "server-only";
import { sql } from "@/lib/db";
import { sendEmail } from "@/lib/integrations/email";
import {
  type ConfirmationDetails,
  type ConfirmationItem,
  renderOrderConfirmation,
} from "@/lib/order-confirmation-email";

export async function sendOrderConfirmation(orderId: string) {
  const [order] = await sql<(ConfirmationDetails & { email: string })[]>`
    select id::text as "orderNumber", contact_name as "name",
           contact_email as "email", street_address as "streetAddress",
           postal_code as "postalCode", city, shipping_ore as "shippingOre"
    from public.orders
    where id = ${orderId} and status = 'paid'
      and confirmation_email_sent_at is null
  `;
  if (!order) return;

  const items = await sql<ConfirmationItem[]>`
    select product_name as "name", quantity, unit_price_ore as "unitPriceOre"
    from public.order_items
    where order_id = ${orderId}
    order by id
  `;
  await sendEmail(
    { to: order.email, ...renderOrderConfirmation(order, items) },
    `order-confirmation-${order.orderNumber}`,
  );

  await sql`
    update public.orders set confirmation_email_sent_at = now()
    where id = ${orderId} and confirmation_email_sent_at is null
  `;
}
