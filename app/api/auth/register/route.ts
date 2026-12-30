import { isAuthWeakPasswordError } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sql } from "@/lib/db";
import { createAuthClient } from "@/lib/supabase/server";

const registrationError = "Det gick inte att skapa kontot. Försök igen.";
const headers = { "Cache-Control": "no-store" };
const invalidEmail = "Ange en giltig e-postadress.";
const invalidPhone = "Ange ett giltigt svenskt telefonnummer.";
const invalidPostalCode = "Ange ett postnummer med fem siffror.";
const missingPassword = "Ange ett lösenord.";
const requiredText = (message: string) =>
  z.string(message).trim().min(1, message);
const registrationSchema = z.object({
  firstName: requiredText("Ange ditt förnamn."),
  lastName: requiredText("Ange ditt efternamn."),
  email: z
    .string(invalidEmail)
    .trim()
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, invalidEmail),
  password: z.string(missingPassword).min(1, missingPassword),
  phone: z
    .string(invalidPhone)
    .trim()
    .refine(
      (value) =>
        /^(?:0|\+46|0046)[1-9]\d{6,8}$/.test(value.replace(/[ -]/g, "")),
      invalidPhone,
    ),
  streetAddress: requiredText("Ange din gatuadress."),
  postalCode: z
    .string(invalidPostalCode)
    .trim()
    .regex(/^\d{3} ?\d{2}$/, invalidPostalCode),
  city: requiredText("Ange din ort."),
});

function invalidFields(fieldErrors: Record<string, string>) {
  return NextResponse.json(
    { error: "Kontrollera de markerade fälten.", fieldErrors },
    { status: 400, headers },
  );
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin !== null &&
      origin !== `http://${host}` &&
      origin !== `https://${host}`)
  ) {
    return NextResponse.json(
      { error: registrationError },
      { status: 403, headers },
    );
  }

  const mediaType = request.headers
    .get("content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();
  const input =
    mediaType === "application/json"
      ? await request.json().catch(() => null)
      : null;
  const registration = registrationSchema.safeParse(
    input && typeof input === "object" && !Array.isArray(input) ? input : {},
  );
  if (!registration.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of registration.error.issues) {
      fieldErrors[String(issue.path[0])] ??= issue.message;
    }
    return invalidFields(fieldErrors);
  }

  const {
    firstName,
    lastName,
    email,
    password,
    phone,
    streetAddress,
    postalCode,
    city,
  } = registration.data;

  // Keep the Auth cookies on the success response until the profile is saved.
  const registered = NextResponse.json({ ok: true }, { status: 201, headers });
  const supabase = createAuthClient({
    getAll: () => request.cookies.getAll(),
    setAll(cookiesToSet, authHeaders) {
      for (const { name, value, options } of cookiesToSet) {
        registered.cookies.set(name, value, options);
      }
      for (const [name, value] of Object.entries(authHeaders)) {
        registered.headers.set(name, value);
      }
    },
  });
  const { data: current } = await supabase.auth.getUser();
  if (current.user) {
    return NextResponse.json(
      { error: "Du är redan inloggad." },
      { status: 403, headers },
    );
  }

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (isAuthWeakPasswordError(error) || error?.code === "weak_password") {
    return invalidFields({
      password: "Lösenordet uppfyller inte säkerhetskraven.",
    });
  }
  if (error?.code === "email_address_invalid") {
    return invalidFields({ email: invalidEmail });
  }
  if (error) {
    return NextResponse.json(
      { error: registrationError },
      { status: 400, headers },
    );
  }
  if (!data.user || !data.session) {
    return NextResponse.json(
      { error: registrationError },
      { status: 500, headers },
    );
  }

  try {
    await sql`
      insert into public.profiles (user_id, first_name, last_name, phone, street_address, postal_code, city)
      values (${data.user.id}, ${firstName}, ${lastName}, ${phone}, ${streetAddress}, ${postalCode}, ${city})
    `;
  } catch {
    return NextResponse.json(
      { error: registrationError },
      { status: 500, headers },
    );
  }

  return registered;
}
