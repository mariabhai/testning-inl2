"use client";

import { type FormEvent, useState } from "react";

const fields = [
  { name: "firstName", label: "Förnamn", autoComplete: "given-name" },
  { name: "lastName", label: "Efternamn", autoComplete: "family-name" },
  {
    name: "email",
    label: "E-postadress",
    autoComplete: "email",
    type: "email",
    placeholder: "du@exempel.se",
    wide: true,
  },
  {
    name: "password",
    label: "Lösenord",
    autoComplete: "new-password",
    type: "password",
    placeholder: "Välj ett lösenord",
    wide: true,
  },
  {
    name: "phone",
    label: "Telefonnummer",
    autoComplete: "tel",
    type: "tel",
    wide: true,
  },
  {
    name: "streetAddress",
    label: "Gatuadress",
    autoComplete: "street-address",
    wide: true,
  },
  { name: "postalCode", label: "Postnummer", autoComplete: "postal-code" },
  { name: "city", label: "Ort", autoComplete: "address-level2" },
];

type RegistrationErrors = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

const fallbackError = "Det gick inte att skapa kontot. Försök igen.";

export function RegistrationForm() {
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [pending, setPending] = useState(false);

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setPending(true);

    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (response.status === 201) {
        window.location.replace("/konto");
        return;
      }
      setErrors((await response.json()) as RegistrationErrors);
    } catch {
      setErrors({ error: fallbackError });
    }
    setPending(false);
  }

  return (
    <form
      className="konto-auth-form"
      method="post"
      noValidate
      onSubmit={register}
    >
      <div className="konto-register-fields">
        {fields.map(
          ({ name, label, autoComplete, type, placeholder, wide }) => {
            const error = errors.fieldErrors?.[name];
            return (
              <div
                key={name}
                className={wide ? "konto-register-wide" : undefined}
              >
                <label htmlFor={name}>{label}</label>
                <input
                  id={name}
                  name={name}
                  type={type ?? "text"}
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  required
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${name}-error` : undefined}
                />
                {error && <p id={`${name}-error`}>{error}</p>}
              </div>
            );
          },
        )}
      </div>
      {errors.error && <p role="alert">{errors.error}</p>}
      <button type="submit" disabled={pending}>
        {pending ? "Skapar konto…" : "Skapa konto"}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
