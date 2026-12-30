import { z } from "zod";
import { getCurrentAdmin } from "@/lib/current-admin";
import { sql } from "@/lib/db";
import { sendEmail } from "@/lib/integrations/email";
import { getCurrentUser } from "@/lib/supabase/server";
import { syncProductStock } from "@/lib/sync-product-stock";

const bigintId = z
  .string()
  .regex(/^[1-9]\d{0,18}$/)
  .refine((id) => id.length < 19 || id <= "9223372036854775807");

const purchaseBody = z.object({
  supplierId: bigintId,
  productId: bigintId,
  quantity: z.number().int().min(1).max(1000),
});

function invalidPurchase() {
  return Response.json(
    { error: "Kontrollera leverantör, smak och antal." },
    { status: 400 },
  );
}

async function sendSupplierTestOrder(
  purchaseId: string,
  supplierName: string,
  productName: string,
  quantity: number,
) {
  const recipient =
    process.env.SUPPLIER_ORDER_EMAIL?.trim() || "delivered@resend.dev";

  try {
    await sendEmail(
      {
        to: recipient,
        subject: `Beställning till ${supplierName} – inköp #${purchaseId}`,
        text: [
          `Hej ${supplierName}!`,
          "",
          "Vi vill gärna fylla på lagret hos Knas och Krisp.",
          "",
          `Inköpsnummer: #${purchaseId}`,
          `Smak: ${productName}`,
          `Antal påsar: ${quantity}`,
          "",
          "Kan ni snabba på leveransen lite? Det är högt tryck på våra mega super delicious chips och påsarna försvinner från hyllan i rekordfart!",
          "",
          "Krispiga hälsningar,",
          "Knas och Krisp",
        ].join("\n"),
      },
      `supplier-purchase-${purchaseId}`,
    );
    return { status: "sent", recipient, supplierName } as const;
  } catch (error) {
    console.error("Could not email supplier purchase", purchaseId, error);
    return { status: "failed" } as const;
  }
}

export async function POST(request: Request) {
  if (!(await getCurrentAdmin())) {
    const user = await getCurrentUser();
    return new Response(null, { status: user ? 403 : 401 });
  }

  const mediaType = request.headers.get("content-type")?.split(";")[0].trim();
  if (mediaType?.toLowerCase() !== "application/json") {
    return invalidPurchase();
  }

  const body = purchaseBody.safeParse(await request.json().catch(() => null));
  if (!body.success) return invalidPurchase();

  const { supplierId, productId, quantity } = body.data;
  const purchase = await sql.begin(async (transaction) => {
    const [supplier] = await transaction<{ name: string }[]>`
      select name from public.suppliers where id = ${supplierId}
    `;
    if (!supplier) return null;

    const [product] = await transaction<
      { name: string; stock: number; cost_ore: number }[]
    >`
      update public.products
      set stock = stock + ${quantity}
      where id = ${productId}
      returning name, stock, cost_ore
    `;
    if (!product) return null;

    const [saved] = await transaction<{ id: string }[]>`
      insert into public.purchases (supplier_id, product_id, quantity, unit_cost_ore)
      values (${supplierId}, ${productId}, ${quantity}, ${product.cost_ore})
      returning id::text
    `;

    return {
      purchaseId: saved.id,
      stock: product.stock,
      supplierName: supplier.name,
      productName: product.name,
    };
  });
  if (!purchase) return invalidPurchase();

  const { purchaseId, stock, supplierName, productName } = purchase;
  const [supplierEmail] = await Promise.all([
    sendSupplierTestOrder(purchaseId, supplierName, productName, quantity),
    syncProductStock([productId]).catch((error) => {
      console.error(
        "Could not sync stock after admin purchase",
        productId,
        error,
      );
    }),
  ]);

  return Response.json({ purchaseId, stock, supplierEmail }, { status: 201 });
}
