import type { Metadata } from "next";
import CartView from "./CartView";
import "./cart.css";

export const metadata: Metadata = {
  title: "Varukorg | Knas & Krisp",
};

// The page stays on the server. Only CartView runs in the browser, because the
// cart is saved there.
export default function CartPage() {
  return (
    <main className="cart-page">
      <p className="cart-eyebrow">Ditt snacksförråd</p>
      <CartView />
    </main>
  );
}
