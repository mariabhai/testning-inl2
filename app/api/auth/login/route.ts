import { NextResponse } from "next/server";
import { z } from "zod";
import { createRouteAuthClient } from "@/lib/supabase/server";

const invalidCredentials = "Fel e-postadress eller lösenord.";
const headers = { "Cache-Control": "no-store" };
const loginSchema = z.object({ email: z.string(), password: z.string() });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  const mediaType = request.headers
    .get("content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();
  // Next may normalize the host in request.url even for local aliases.
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin !== null &&
      origin !== `http://${host}` &&
      origin !== `https://${host}`)
  ) {
    return NextResponse.json(
      { error: invalidCredentials },
      { status: 403, headers },
    );
  }
  const input =
    mediaType === "application/json"
      ? await request.json().catch(() => null)
      : null;
  const login = loginSchema.safeParse(input);
  if (!login.success) {
    return NextResponse.json(
      { error: invalidCredentials },
      { status: 400, headers },
    );
  }

  const supabase = await createRouteAuthClient();
  const { data } = await supabase.auth.getUser();
  if (data.user) {
    return NextResponse.json(
      { error: "Du är redan inloggad." },
      { status: 403, headers },
    );
  }
  const { error } = await supabase.auth.signInWithPassword(login.data);

  if (error?.code === "invalid_credentials") {
    return NextResponse.json(
      { error: invalidCredentials },
      { status: 401, headers },
    );
  }

  if (error) {
    return NextResponse.json(
      { error: "Det gick inte att logga in. Försök igen." },
      { status: 500, headers },
    );
  }

  return NextResponse.json({ ok: true }, { headers });
}
