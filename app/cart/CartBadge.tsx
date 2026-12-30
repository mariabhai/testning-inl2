"use client";

import { useCart } from "./CartProvider";
import "./cart.css";

// The number of units in the cart, not the number of lines.
export default function CartBadge() {
  const { items, addCount } = useCart();
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  // A new key on every add makes React draw a new span, which plays the
  // bump animation again. Before the first add there is no animation.
  return (
    <span
      key={addCount}
      className={addCount > 0 ? "cart-badge cart-badge-bump" : "cart-badge"}
    >
      <span className="sr-only">Antal i varukorgen: </span>
      {count}
    </span>
  );
}
