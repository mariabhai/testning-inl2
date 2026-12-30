import { NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import {
  guestOrderCookieName,
  guestOrderCookieOptions,
  guestOrderToken,
  hasGuestOrderSecret,
} from "@/lib/guest-order-access";
import { startPayment } from "@/lib/integrations/payment";
import { calculateShipping } from "@/lib/shipping";
import { getCurrentUser } from "@/lib/supabase/server";

const headers = { "Cache-Control": "no-store" };
const invalidItems = "Kontrollera produkterna och antalet i din varukorg.";
const paymentError =
  "Betalningen är inte tillgänglig just nu. Försök igen om en stund.";
const textField = (message: string) =>
  z.preprocess(
    (value) => (typeof value === "string" ? value : ""),
    z.string().trim().min(1, message),
  );
const contactSchema = z.object({
  name: textField("Ange ditt för- och efternamn."),
  email: textField("Ange en giltig e-postadress.").pipe(
    z.email("Ange en giltig e-postadress."),
  ),
  phone: textField("Ange ett giltigt svenskt telefonnummer.").refine(
    (value) =>
      /^(?:0|\+46|0046)[1-9]\d{6,8}$/.test(value.replace(/[ \u00a0-]/g, "")),
    "Ange ett giltigt svenskt telefonnummer.",
  ),
  streetAddress: textField("Ange din gatuadress."),
  postalCode: textField("Ange ett postnummer med fem siffror.").refine(
    (value) => /^\d{3} ?\d{2}$/.test(value),
    "Ange ett postnummer med fem siffror.",
  ),
  city: textField("Ange din ort."),
});
const itemsSchema = z
  .array(
    z.object({
      productId: z.string().regex(/^[1-9]\d*$/),
      quantity: z.number().int().positive(),
    }),
  )
  .min(1);

type Line = {
  productId: string;
  productName: string;
  unitPriceOre: number;
  unitCostOre: number;
  quantity: number;
};

export async function POST(request: Request) {
  if (!hasGuestOrderSecret()) {
    return NextResponse.json(
      { error: "Det gick inte att spara beställningen. Försök igen." },
      { status: 500, headers },
    );
  }
  const input = await request.json().catch(() => null);
  const customer = await getCurrentUser();
  const suppliedContact =
    input?.contact && typeof input.contact === "object" ? input.contact : {};
  const contactResult = contactSchema.safeParse({
    ...suppliedContact,
    email: customer?.email ?? suppliedContact.email,
  });
  if (!contactResult.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of contactResult.error.issues) {
      const field = String(issue.path[0]);
      fieldErrors[field] ??= issue.message;
    }
    return NextResponse.json(
      { error: "Kontrollera de markerade fälten.", fieldErrors },
      { status: 400, headers },
    );
  }
  const contact = contactResult.data;
  const itemsResult = itemsSchema.safeParse(input?.items);
  if (
    !itemsResult.success ||
    new Set(itemsResult.data.map((item) => item.productId)).size !==
      itemsResult.data.length
  ) {
    return NextResponse.json({ error: invalidItems }, { status: 400, headers });
  }
  const items = itemsResult.data;

  let order: { orderNumber: string; lines: Line[]; shippingOre: number };
  try {
    const result = await sql.begin(async (transaction) => {
      const ids = items.map((item) => item.productId);
      // Product locks serialize checkout stock checks for the same flavours.
      const products = await transaction<
        {
          id: string;
          name: string;
          priceOre: number;
          costOre: number;
          stock: number;
        }[]
      >`
        select id::text, name, price_ore as "priceOre", cost_ore as "costOre", stock
        from public.products where id::text in ${transaction(ids)} for update
      `;
      const unavailableProductIds = ids.filter(
        (id) => !products.some((product) => product.id === id),
      );
      if (unavailableProductIds.length) return { unavailableProductIds };

      const held = await transaction<{ productId: string; quantity: number }[]>`
        select order_items.product_id::text as "productId",
               sum(order_items.quantity)::int as quantity
        from public.order_items
        join public.orders on orders.id = order_items.order_id
        where order_items.product_id::text in ${transaction(ids)}
          and orders.status = 'pending'
        group by order_items.product_id
      `;
      const availableQuantities: Record<string, number> = {};
      const soldOutProductIds = items
        .filter((item) => {
          const product = products.find((row) => row.id === item.productId);
          const reserved = held.find((row) => row.productId === item.productId);
          const available = Math.max(
            0,
            (product?.stock ?? 0) - (reserved?.quantity ?? 0),
          );
          if (item.quantity <= available) return false;
          availableQuantities[item.productId] = available;
          return true;
        })
        .map((item) => item.productId);
      if (soldOutProductIds.length)
        return { soldOutProductIds, availableQuantities };

      const lines: Line[] = items.map((item) => {
        const product = products.find((row) => row.id === item.productId);
        if (!product) throw new Error("Unavailable product");
        return {
          productId: item.productId,
          productName: product.name,
          unitPriceOre: product.priceOre,
          unitCostOre: product.costOre,
          quantity: item.quantity,
        };
      });
      const subtotalOre = lines.reduce(
        (sum, line) => sum + line.unitPriceOre * line.quantity,
        0,
      );
      const shippingOre = calculateShipping(subtotalOre);
      const [saved] = await transaction<{ id: string }[]>`
        insert into public.orders (user_id, contact_name, contact_email, contact_phone, street_address, postal_code, city, shipping_ore)
        values (${customer?.id ?? null}, ${contact.name}, ${contact.email}, ${contact.phone}, ${contact.streetAddress}, ${contact.postalCode}, ${contact.city}, ${shippingOre})
        returning id::text
      `;
      for (const line of lines) {
        await transaction`
          insert into public.order_items (order_id, product_id, product_name, unit_price_ore, unit_cost_ore, quantity)
          values (${saved.id}, ${line.productId}, ${line.productName}, ${line.unitPriceOre}, ${line.unitCostOre}, ${line.quantity})
        `;
      }
      return { orderNumber: saved.id, lines, shippingOre };
    });
    if ("unavailableProductIds" in result) {
      return NextResponse.json(
        {
          error:
            "En smak har försvunnit från sortimentet och har tagits bort från din varukorg.",
          unavailableProductIds: result.unavailableProductIds,
        },
        { status: 400, headers },
      );
    }
    if ("soldOutProductIds" in result) {
      return NextResponse.json(
        {
          error: "En smak är slutknaprad just nu.",
          soldOutProductIds: result.soldOutProductIds,
          availableQuantities: result.availableQuantities,
        },
        { status: 400, headers },
      );
    }
    order = result as {
      orderNumber: string;
      lines: Line[];
      shippingOre: number;
    };
  } catch {
    return NextResponse.json(
      { error: "Det gick inte att spara beställningen. Försök igen." },
      { status: 500, headers },
    );
  }

  try {
    const payment = await startPayment(
      order.orderNumber,
      order.lines,
      order.shippingOre,
      contact.email,
      new URL(request.url).origin,
    );
    await sql`
      update public.orders set stripe_session_id = ${payment.sessionId}
      where id = ${order.orderNumber}
    `;
    const response = NextResponse.json(
      { orderNumber: order.orderNumber, clientSecret: payment.clientSecret },
      { status: 201, headers },
    );
    if (!customer) {
      response.cookies.set(
        guestOrderCookieName(order.orderNumber),
        guestOrderToken(payment.sessionId),
        guestOrderCookieOptions,
      );
    }
    return response;
  } catch {
    await sql`
      update public.orders set status = 'cancelled'
      where id = ${order.orderNumber} and status = 'pending'
    `;
    return NextResponse.json({ error: paymentError }, { status: 503, headers });
  }
}
