"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { type CartItem, useCart } from "@/app/cart/CartProvider";
import { formatPrice } from "@/lib/format-price";
import type { CartProduct } from "@/lib/products";
import {
  calculateShipping,
  freeShippingFromOre,
  shippingFeeOre,
} from "@/lib/shipping";

type CartLookup = {
  products: CartProduct[];
  unavailableProductIds: string[];
};

// The cart lines, the bill and the notices. The cart itself lives in the
// browser, so this part has to run there.
export default function CartView() {
  const { items, loaded, setQuantity, removeItem } = useCart();
  const [products, setProducts] = useState<CartProduct[] | null>(null);
  const [checked, setChecked] = useState(false);
  const [removedNotice, setRemovedNotice] = useState(false);
  const [failed, setFailed] = useState(false);

  // Once the saved cart is read, look up its products one time and take out
  // the ones that no longer exist.
  useEffect(() => {
    if (!loaded || checked) {
      return;
    }
    setChecked(true);

    const params = new URLSearchParams();
    for (const item of items) {
      params.append("productId", item.productId);
    }

    fetch(`/api/cart?${params}`)
      .then(async (response) => {
        if (!response.ok) {
          setFailed(true);
          return;
        }
        const lookup: CartLookup = await response.json();
        for (const id of lookup.unavailableProductIds) {
          removeItem(id);
        }
        setRemovedNotice(lookup.unavailableProductIds.length > 0);
        setProducts(lookup.products);
      })
      .catch(() => setFailed(true));
  }, [loaded, checked, items, removeItem]);

  if (failed) {
    return (
      <p className="cart-message" role="alert">
        Det gick inte att hämta varukorgen. Ladda om sidan och försök igen.
      </p>
    );
  }

  if (products === null) {
    return (
      <p className="cart-message" aria-live="polite">
        Laddar varukorgen…
      </p>
    );
  }

  // Each cart item together with its current product data. An item whose
  // product wasn't found is skipped.
  const lines: (CartItem & { product: CartProduct })[] = [];
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (product) {
      lines.push({ ...item, product });
    }
  }
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotalOre = lines.reduce(
    (sum, line) => sum + line.product.priceOre * line.quantity,
    0,
  );
  const shippingOre = calculateShipping(subtotalOre);
  // Checkout waits until no line wants more bags than are left.
  const hasTooManyBags = lines.some(
    (line) => line.quantity > line.product.availableQuantity,
  );

  return (
    <>
      <h1 className="cart-title">Varukorg ({count})</h1>

      {removedNotice && (
        <section className="cart-notice" aria-labelledby="cart-notice-title">
          <h2 id="cart-notice-title">En smak har försvunnit</h2>
          <p>
            En smak har försvunnit från sortimentet och har tagits bort från din
            varukorg.
          </p>
        </section>
      )}

      {lines.length === 0 ? (
        <div className="cart-empty">
          <h2>Här var det tomt.</h2>
          <p>Din varukorg väntar på lite knas.</p>
          <div className="cart-empty-actions">
            <Link href="/produkter" className="cart-button">
              Alla smaker
            </Link>
            <button type="button" className="cart-button" disabled>
              Till kassan
            </button>
          </div>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-lines">
            {lines.map(({ productId, quantity, product }) => (
              <li key={productId} className="cart-line">
                <Link
                  href={`/produkter/${product.slug}`}
                  className="cart-line-media"
                >
                  <Image
                    src={product.imagePath}
                    alt={`Påsen ${product.name}`}
                    width={96}
                    height={134}
                  />
                </Link>
                <div className="cart-line-info">
                  <p className="cart-line-category">{product.categoryName}</p>
                  <h2>
                    <Link href={`/produkter/${product.slug}`}>
                      {product.name}
                    </Link>
                  </h2>
                  {quantity > product.availableQuantity && (
                    <StockWarning available={product.availableQuantity} />
                  )}
                  <button
                    type="button"
                    className="cart-remove"
                    onClick={() => removeItem(productId)}
                  >
                    Ta bort<span className="sr-only"> {product.name}</span>
                  </button>
                </div>
                <div className="cart-line-actions">
                  <div className="cart-quantity">
                    <button
                      type="button"
                      aria-label={`Minska antal ${product.name}`}
                      disabled={quantity === 1}
                      onClick={() => setQuantity(productId, quantity - 1)}
                    >
                      −
                    </button>
                    <output aria-live="polite">{quantity}</output>
                    <button
                      type="button"
                      aria-label={`Öka antal ${product.name}`}
                      onClick={() => setQuantity(productId, quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <p className="cart-line-price">
                    {formatPrice(product.priceOre * quantity)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <section className="cart-bill" aria-labelledby="cart-bill-title">
            <h2 id="cart-bill-title">Notan</h2>
            <dl className="cart-bill-rows">
              <div>
                <dt>Delsumma</dt>
                <dd>{formatPrice(subtotalOre)}</dd>
              </div>
              <div>
                <dt>Frakt</dt>
                <dd>{formatPrice(shippingOre)}</dd>
              </div>
            </dl>
            <dl className="cart-bill-total">
              <div>
                <dt>Totalt</dt>
                <dd aria-live="polite">
                  {formatPrice(subtotalOre + shippingOre)}
                </dd>
              </div>
            </dl>
            {/* A link can't be disabled, so a disabled button takes its place. */}
            {hasTooManyBags ? (
              <button type="button" className="cart-button" disabled>
                Till kassan
              </button>
            ) : (
              <Link href="/kassa" className="cart-button">
                Till kassan
              </Link>
            )}
            <p className="cart-bill-note">
              Frakt {formatPrice(shippingFeeOre)} under{" "}
              {formatPrice(freeShippingFromOre)}. Fri frakt från{" "}
              {formatPrice(freeShippingFromOre)}.
            </p>
          </section>
        </div>
      )}
    </>
  );
}

// Beside a line with more bags than are left: how many there are, or that the
// flavour is sold out.
function StockWarning({ available }: { available: number }) {
  if (available <= 0) {
    return <p className="cart-sold-out">Slutknaprad – snart tillbaka!</p>;
  }
  return (
    <p className="cart-stock-warning">
      Endast {available} {available === 1 ? "påse" : "påsar"} kvar i lager.
    </p>
  );
}
