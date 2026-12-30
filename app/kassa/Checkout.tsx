"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { useCart } from "@/app/cart/CartProvider";
import type { OrderContact } from "@/lib/order-types";
import type { CartProduct } from "@/lib/products";
import { calculateShipping } from "@/lib/shipping";
import DemoNotice from "./DemoNotice";
import OrderSummary from "./OrderSummary";
import StripePayment from "./StripePayment";

const fields = [
  {
    key: "name",
    label: "För- och efternamn",
    placeholder: "Alex Exempel",
    autoComplete: "name",
    type: "text",
  },
  {
    key: "email",
    label: "E-postadress",
    placeholder: "du@exempel.se",
    autoComplete: "email",
    type: "email",
  },
  {
    key: "phone",
    label: "Telefonnummer",
    placeholder: "070 123 45 67",
    autoComplete: "tel",
    type: "tel",
  },
  {
    key: "streetAddress",
    label: "Gatuadress",
    placeholder: "Krispvägen 12",
    autoComplete: "street-address",
    type: "text",
  },
  {
    key: "postalCode",
    label: "Postnummer",
    placeholder: "123 45",
    autoComplete: "postal-code",
    type: "text",
  },
  {
    key: "city",
    label: "Ort",
    placeholder: "Smakstad",
    autoComplete: "address-level2",
    type: "text",
  },
] as const;
const draftKey = "knas-och-krisp-checkout-draft";

export default function Checkout({
  initialContact,
  accountEmail,
}: {
  initialContact: OrderContact;
  accountEmail: string | null;
}) {
  const { items, loaded, removeItem } = useCart();
  const [products, setProducts] = useState<CartProduct[] | null>(null);
  const lookupStarted = useRef(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [soldOutProductIds, setSoldOutProductIds] = useState<string[]>([]);
  const [availableQuantities, setAvailableQuantities] = useState<
    Record<string, number>
  >({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [contact, setContact] = useState<OrderContact>(initialContact);

  useEffect(() => {
    const saved = sessionStorage.getItem(draftKey);
    if (!saved) return;
    const draft: OrderContact = JSON.parse(saved);
    // Even an intentionally empty entry takes priority over profile defaults.
    setContact({ ...draft, email: accountEmail ?? draft.email });
  }, [accountEmail]);

  useEffect(() => {
    if (!loaded || lookupStarted.current) return;
    lookupStarted.current = true;
    const params = new URLSearchParams();
    for (const item of items) params.append("productId", item.productId);
    fetch(`/api/cart?${params}`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Cart lookup failed");
        const lookup: {
          products: CartProduct[];
          unavailableProductIds: string[];
        } = await response.json();
        for (const id of lookup.unavailableProductIds) removeItem(id);
        if (lookup.unavailableProductIds.length)
          setNotice(
            "En smak har försvunnit från sortimentet och har tagits bort från din varukorg.",
          );
        setProducts(lookup.products);
      })
      .catch(() =>
        setError(
          "Det gick inte att hämta varukorgen. Ladda om sidan och försök igen.",
        ),
      );
  }, [items, loaded, removeItem]);

  const tooManyBags = items.some((item) => {
    const product = products?.find((row) => row.id === item.productId);
    if (!product) return false;
    const available =
      availableQuantities[item.productId] ?? product.availableQuantity;
    return item.quantity > available;
  });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || tooManyBags) return;
    setPending(true);
    setError("");
    setSoldOutProductIds([]);
    setFieldErrors({});
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, contact }),
      });
      const result = await response.json();
      if (!response.ok) {
        setSoldOutProductIds(result.soldOutProductIds ?? []);
        setAvailableQuantities(result.availableQuantities ?? {});
        if (!result.soldOutProductIds?.length) setError(result.error);
        setFieldErrors(result.fieldErrors ?? {});
        for (const id of result.unavailableProductIds ?? []) removeItem(id);
        if (result.unavailableProductIds?.length) setNotice(result.error);
        return;
      }
      setClientSecret(result.clientSecret);
      sessionStorage.removeItem(draftKey);
    } catch {
      setError("Det gick inte att spara beställningen. Försök igen.");
    } finally {
      setPending(false);
    }
  }

  if (products === null) {
    return (
      <div className="checkout-content">
        <h1>Kassa</h1>
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <p aria-live="polite">Laddar varukorgen…</p>
        )}
        <DemoNotice />
      </div>
    );
  }
  const lines = items.flatMap((item) => {
    const product = products.find((product) => product.id === item.productId);
    return product
      ? [
          {
            productName: product.name,
            unitPriceOre: product.priceOre,
            quantity: item.quantity,
            imagePath: product.imagePath,
            availableQuantity:
              availableQuantities[item.productId] ?? product.availableQuantity,
          },
        ]
      : [];
  });
  if (!lines.length) {
    return (
      <div className="checkout-content">
        <h1>Kassa</h1>
        {notice && (
          <p className="checkout-notice" aria-live="polite">
            {notice}
          </p>
        )}
        <h2>Här var det tomt.</h2>
        <p>Din varukorg väntar på lite knas.</p>
        <Link className="checkout-button" href="/produkter">
          Alla smaker
        </Link>
      </div>
    );
  }
  const subtotalOre = lines.reduce(
    (sum, line) => sum + line.quantity * line.unitPriceOre,
    0,
  );
  const shippingOre = calculateShipping(subtotalOre);
  if (clientSecret) {
    return (
      <div className="checkout-layout checkout-layout--payment">
        <div className="checkout-content checkout-payment-heading">
          <p className="checkout-eyebrow">Snart är det snackdags</p>
          <h1>Betalning</h1>
        </div>
        <OrderSummary
          items={lines}
          shippingOre={shippingOre}
          totalOre={subtotalOre + shippingOre}
          paymentStarted
        />
        <section className="checkout-content checkout-payment">
          <DemoNotice />
          <div className="checkout-payment-box">
            <StripePayment clientSecret={clientSecret} />
          </div>
        </section>
      </div>
    );
  }
  return (
    <form
      className="checkout-layout"
      onSubmit={submit}
      noValidate
      aria-busy={pending}
    >
      <div className="checkout-content">
        <Link href="/varukorg" className="checkout-back">
          ← Tillbaka till varukorgen
        </Link>
        <p className="checkout-eyebrow">Snart är det snackdags</p>
        <h1>Kassa</h1>
        {notice && (
          <p className="checkout-notice" aria-live="polite">
            {notice}
          </p>
        )}
        {!accountEmail && (
          <aside className="checkout-sign-in">
            <p>
              Har du redan ett konto? Logga in för att spara din beställning i
              din orderhistorik.
            </p>
            <Link
              href="/konto?returnTo=/kassa"
              onClick={() =>
                sessionStorage.setItem(draftKey, JSON.stringify(contact))
              }
            >
              Logga in →
            </Link>
          </aside>
        )}
        <h2>Kontakt &amp; leverans</h2>
        <div className="checkout-fields">
          {fields.map((field) => (
            <div
              className={
                field.key === "name" || field.key === "streetAddress"
                  ? "checkout-field checkout-field-wide"
                  : "checkout-field"
              }
              key={field.key}
            >
              <label htmlFor={field.key}>{field.label}</label>
              <input
                id={field.key}
                name={field.key}
                type={field.type}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                value={
                  field.key === "email" && accountEmail
                    ? accountEmail
                    : contact[field.key]
                }
                readOnly={field.key === "email" && Boolean(accountEmail)}
                required
                aria-invalid={Boolean(fieldErrors[field.key])}
                aria-describedby={
                  fieldErrors[field.key] ? `${field.key}-error` : undefined
                }
                onChange={(event) =>
                  setContact({ ...contact, [field.key]: event.target.value })
                }
              />
              {fieldErrors[field.key] && (
                <p id={`${field.key}-error`} className="checkout-field-error">
                  {fieldErrors[field.key]}
                </p>
              )}
            </div>
          ))}
        </div>
        <DemoNotice />
      </div>
      <OrderSummary
        items={lines}
        shippingOre={shippingOre}
        totalOre={subtotalOre + shippingOre}
      />
      <div className="checkout-submit">
        {soldOutProductIds.map((id) => {
          const product = products.find((item) => item.id === id);
          return (
            <p className="checkout-notice" role="alert" key={id}>
              {product?.name ?? "Smaken"} är slutknaprad just nu, men den kommer
              snart tillbaka. Ta bort den eller minska antalet i{" "}
              <Link href="/varukorg">varukorgen</Link> för att fortsätta.
            </p>
          );
        })}
        {error && (
          <p className="checkout-notice" role="alert">
            {error}
          </p>
        )}
        <button
          className="checkout-button"
          type="submit"
          disabled={pending || tooManyBags}
        >
          {pending ? "Startar betalningen…" : "Till betalning"}
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </form>
  );
}
