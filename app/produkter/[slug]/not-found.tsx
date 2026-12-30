import Link from "next/link";
import "./product.css";

// Shown with status 404 when page.tsx calls notFound().
export default function ProductNotFound() {
  return (
    <main className="product-not-found">
      <h1>Smaken finns inte</h1>
      <p>Vi hittar ingen smak på den här adressen.</p>
      <Link href="/produkter">Alla smaker</Link>
    </main>
  );
}
