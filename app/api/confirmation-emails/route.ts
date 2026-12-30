import { z } from "zod";
import { sql } from "@/lib/db";
import { sendEmail } from "@/lib/integrations/email";
import {
  type ConfirmationDetails,
  type ConfirmationItem,
  renderOrderConfirmation,
} from "@/lib/order-confirmation-email";
import { createRouteAuthClient } from "@/lib/supabase/server";

const maxBigintOrderNumber = "9223372036854775807";
const resendBody = z.object({
  orderNumber: z
    .string()
    .regex(/^[1-9]\d{0,18}$/)
    // Decimal strings of equal length sort in numeric order.
    .refine(
      (value) =>
        value.length < maxBigintOrderNumber.length ||
        value <= maxBigintOrderNumber,
    ),
});

export async function POST(request: Request) {
  const supabase = await createRouteAuthClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return new Response(null, { status: 401 });
  }
  const userId = data.user.id;

  const mediaType = request.headers.get("content-type")?.split(";")[0].trim();
  if (mediaType?.toLowerCase() !== "application/json") {
    return new Response(null, { status: 400 });
  }
  const body = resendBody.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return new Response(null, { status: 400 });
  }
  const { orderNumber } = body.data;

  const status = await sql.begin(async (transaction) => {
    // Keep the row locked through sending so another resend sees the new time.
    const [order] = await transaction<
      (ConfirmationDetails & { email: string; sentRecently: boolean | null })[]
    >`
      select id::text as "orderNumber", contact_name as "name",
             contact_email as "email", street_address as "streetAddress",
             postal_code as "postalCode", city, shipping_ore as "shippingOre",
             confirmation_email_sent_at > clock_timestamp() - interval '1 minute' as "sentRecently"
      from public.orders
      where id = ${orderNumber} and user_id = ${userId} and status = 'paid'
      for update
    `;
    if (!order) return 404;
    if (order.sentRecently) return 429;

    const items = await transaction<ConfirmationItem[]>`
      select product_name as "name", quantity, unit_price_ore as "unitPriceOre"
      from public.order_items
      where order_id = ${orderNumber}
      order by id
    `;
    const message = {
      to: order.email,
      ...renderOrderConfirmation(order, items),
    };
    try {
      await sendEmail(message, crypto.randomUUID());
    } catch {
      return 503;
    }

    await transaction`
      update public.orders set confirmation_email_sent_at = clock_timestamp()
      where id = ${orderNumber}
    `;
    return 200;
  });

  return new Response(null, { status });
}
