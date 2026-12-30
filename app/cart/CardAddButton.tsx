"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import { useConfirmation } from "./useConfirmation";

// The + on a product card. Each press adds one bag without leaving the page.
// When the flavour is sold out it is disabled, with Slutsåld beside it.
// With only 1–4 bags left, Fåtal kvar! shows beside it instead.
export default function CardAddButton({
  productId,
  productName,
  isSoldOut,
  isLowStock,
}: {
  productId: string;
  productName: string;
  isSoldOut: boolean;
  isLowStock: boolean;
}) {
  const { addItem } = useCart();
  // How many times this button has been pressed since the page loaded.
  const [presses, setPresses] = useState(0);
  const confirmation = useConfirmation();

  function handleClick() {
    addItem(productId);
    setPresses(presses + 1);
    confirmation.show();
  }

  return (
    <div className="card-add">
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
      <button
        type="button"
        aria-label={`Lägg ${productName} i varukorgen`}
        className="card-add-button"
        disabled={isSoldOut}
        onClick={handleClick}
      >
        {/* The span draws the square. A new key on every press makes React
            draw a new span, which plays the bump again, like CartBadge.
            The button itself stays, so keyboard focus stays on it. */}
        <span
          key={presses}
          className={
            presses > 0 ? "card-add-square card-add-bump" : "card-add-square"
          }
        >
          +
        </span>
      </button>
    </div>
  );
}
