"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import { useConfirmation } from "./useConfirmation";

// Choose how many, then add them all to the cart with one click.
// Changing the number leaves the cart alone until Lägg i varukorg is pressed.
// A sold-out flavour keeps the controls on the page, but all are disabled, with
// Slutsåld beside them. With only 1–4 bags left, Fåtal kvar! shows in the
// same place.
export default function AddToCartButton({
  productId,
  isSoldOut,
  isLowStock,
}: {
  productId: string;
  isSoldOut: boolean;
  isLowStock: boolean;
}) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const confirmation = useConfirmation();

  // After the add the selector starts over at one.
  function handleAdd() {
    addItem(productId, quantity);
    setQuantity(1);
    confirmation.show();
  }

  return (
    <div className="add-to-cart-row">
      <div className="quantity-selector">
        <button
          type="button"
          aria-label="Minska antal"
          disabled={isSoldOut || quantity === 1}
          onClick={() => setQuantity(quantity - 1)}
        >
          −
        </button>
        <output aria-live="polite">{quantity}</output>
        <button
          type="button"
          aria-label="Öka antal"
          disabled={isSoldOut}
          onClick={() => setQuantity(quantity + 1)}
        >
          +
        </button>
      </div>
      <button
        type="button"
        className="add-to-cart"
        disabled={isSoldOut}
        onClick={handleAdd}
      >
        Lägg i varukorg
      </button>
      {/* An <output> is read aloud by screen readers when its text changes.
          The output stays on the page; only the black label inside it comes
          and goes, so there is no empty black box. */}
      <output>
        {confirmation.visible && (
          <span className="add-confirmation">Smaken säkrad</span>
        )}
        {isSoldOut && <span className="sold-out-hint">Slutsåld</span>}
        {/* Hidden while Smaken säkrad shows, so there is one label at a time. */}
        {isLowStock && !confirmation.visible && (
          <span className="low-stock-hint">Fåtal kvar!</span>
        )}
      </output>
    </div>
  );
}
