"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useCart } from "@/app/cart/CartProvider";

export function LoginForm({
  returnTo = "/konto",
}: {
  returnTo?: "/konto" | "/kassa";
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      if (response.ok) {
        window.location.replace(returnTo);
        return;
      }

      if (response.status === 401) {
        const { error } = (await response.json()) as { error: string };
        setError(error);
      } else {
        setError("Det gick inte att logga in. Försök igen.");
      }
    } catch {
      setError("Det gick inte att logga in. Försök igen.");
    }
    setPending(false);
  }

  return (
    <form className="konto-auth-form" method="post" onSubmit={signIn}>
      <label htmlFor="email">E-postadress</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="username"
        placeholder="du@exempel.se"
        required
      />
      <label htmlFor="password">Lösenord</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={pending}>
        {pending ? "Loggar in…" : "Logga in"}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const { clearCart } = useCart();
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function signOut() {
    setError(false);
    setPending(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (response.status === 204) {
        clearCart();
        router.refresh();
        return;
      }
    } catch {
      // A failed request leaves the current page available for another attempt.
    }
    setError(true);
    setPending(false);
  }

  return (
    <>
      <button
        className="konto-logout"
        type="button"
        onClick={signOut}
        disabled={pending}
      >
        {pending ? "Loggar ut…" : "Logga ut"}
      </button>
      {error && <p role="alert">Det gick inte att logga ut. Försök igen.</p>}
    </>
  );
}
