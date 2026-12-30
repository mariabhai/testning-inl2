"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/app/cart/CartProvider";

export default function ClearConfirmationCart() {
  const { clearCart, loaded } = useCart();
  const cleared = useRef(false);

  useEffect(() => {
    if (loaded && !cleared.current) {
      cleared.current = true;
      clearCart();
    }
  }, [loaded, clearCart]);

  return null;
}
