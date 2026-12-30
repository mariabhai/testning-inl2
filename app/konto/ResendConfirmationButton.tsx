"use client";

import { useState } from "react";

const messages: Record<number, string> = {
  200: "Bekräftelsen är på väg till din inkorg.",
  429: "Du fick nyss en bekräftelse. Vänta en minut och försök igen.",
  503: "Mejlet krånglar just nu. Försök igen om en stund.",
};
const sendError = "Det gick inte att skicka bekräftelsen.";

export function ResendConfirmationButton({
  orderNumber,
}: {
  orderNumber: string;
}) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  async function resend() {
    setSending(true);
    setMessage("");
    try {
      const response = await fetch("/api/confirmation-emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber }),
      });
      setMessage(messages[response.status] ?? sendError);
    } catch {
      setMessage(sendError);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="konto-order-confirmation">
      <button type="button" onClick={resend} disabled={sending}>
        {sending ? "Skickar…" : "Skicka bekräftelsen igen"}
      </button>
      <output>
        {sending ? <span className="sr-only">Skickar…</span> : message}
      </output>
    </div>
  );
}
