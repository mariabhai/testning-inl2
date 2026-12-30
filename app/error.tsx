"use client";

import type { ErrorInfo } from "next/error";
import "./storefront-state.css";

export default function StorefrontError({ retry }: ErrorInfo) {
  return (
    <main className="storefront-state">
      <div className="storefront-state__content">
        <div role="alert">
          <h1>Något gick fel</h1>
          <p>Sidan kunde inte visas.</p>
        </div>
        <button
          className="storefront-state__action"
          type="button"
          onClick={retry}
        >
          Försök igen
        </button>
      </div>
    </main>
  );
}
