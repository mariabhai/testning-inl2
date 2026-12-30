import { NextResponse } from "next/server";
import { z } from "zod";
import { getCartProducts } from "@/lib/products";

// Every productId is a whole number from 1, as in POST /api/orders.
const idsSchema = z.array(z.string().regex(/^[1-9]\d*$/));

// GET /api/cart?productId=1&productId=2
// Returns the products that still exist, each with its available bags, and
// the IDs that don't.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = idsSchema.safeParse(searchParams.getAll("productId"));

  // One invalid ID turns away the whole lookup before any product is read.
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Kontrollera produkterna i din varukorg." },
      { status: 400 },
    );
  }
  const ids = parsed.data;

  // An empty cart needs no database query.
  if (ids.length === 0) {
    return NextResponse.json({ products: [], unavailableProductIds: [] });
  }

  const products = await getCartProducts(ids);
  const unavailableProductIds = ids.filter(
    (id) => !products.some((product) => product.id === id),
  );

  return NextResponse.json({ products, unavailableProductIds });
}
