"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

type Option = { id: string; name: string };
type SupplierEmail =
  | { status: "sent"; recipient: string; supplierName: string }
  | { status: "failed" };

export function PurchaseForm({
  suppliers,
  products,
}: {
  suppliers: Option[];
  products: Option[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSaving(true);
    setError("");
    setConfirmation("");

    try {
      const response = await fetch("/api/admin/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierId: fields.get("supplierId"),
          productId: fields.get("productId"),
          quantity: Number(fields.get("quantity")),
        }),
      });

      if (response.status === 400) {
        const { error } = await response.json();
        setError(error);
      } else if (response.ok) {
        const { supplierEmail }: { supplierEmail: SupplierEmail } =
          await response.json();
        form.reset();
        if (supplierEmail.status === "sent") {
          setConfirmation(
            `Inköpet är registrerat. Testbeställningen för ${supplierEmail.supplierName} har skickats till ${supplierEmail.recipient}.`,
          );
        } else {
          setConfirmation("Inköpet är registrerat. Mejlet kunde inte skickas.");
        }
        router.refresh();
      } else {
        setError("Det gick inte att registrera inköpet.");
      }
    } catch {
      setError("Det gick inte att registrera inköpet.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-purchase-form" onSubmit={submit} noValidate>
      <div className="admin-purchase-field">
        <label htmlFor="supplier">Leverantör</label>
        <select id="supplier" name="supplierId" required defaultValue="">
          <option value="" disabled>
            Välj leverantör
          </option>
          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>
              {supplier.name}
            </option>
          ))}
        </select>
      </div>
      <div className="admin-purchase-field">
        <label htmlFor="product">Smak</label>
        <select id="product" name="productId" required defaultValue="">
          <option value="" disabled>
            Välj smak
          </option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name}
            </option>
          ))}
        </select>
      </div>
      <div className="admin-purchase-field">
        <label htmlFor="bag-count">Antal påsar</label>
        <input
          id="bag-count"
          name="quantity"
          type="number"
          min={1}
          max={1000}
          step={1}
          required
        />
      </div>
      <button type="submit" disabled={saving}>
        Registrera inköp
      </button>
      {error && <p role="alert">{error}</p>}
      {confirmation && <output>{confirmation}</output>}
    </form>
  );
}
