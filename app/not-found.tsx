import Link from "next/link";
import "./storefront-state.css";

export default function NotFound() {
  return (
    <main className="storefront-state storefront-state--not-found">
      <div className="storefront-state__content">
        <p className="storefront-state__code">404</p>
        <h1>Sidan finns inte</h1>
        <p>Vi hittar ingen sida på den här adressen.</p>
        <Link className="storefront-state__action" href="/produkter">
          Alla smaker
        </Link>
      </div>
    </main>
  );
}
