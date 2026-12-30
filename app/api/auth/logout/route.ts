import { NextResponse } from "next/server";
import { createRouteAuthClient } from "@/lib/supabase/server";

export async function POST() {
  const headers = { "Cache-Control": "no-store" };
  const supabase = await createRouteAuthClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    return NextResponse.json(
      { error: "Det gick inte att logga ut. Försök igen." },
      { status: 500, headers },
    );
  }

  return new NextResponse(null, { status: 204, headers });
}
