import { type NextRequest, NextResponse } from "next/server";
import { createAuthClient } from "@/lib/supabase/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createAuthClient({
    getAll: () => request.cookies.getAll(),
    setAll(cookiesToSet, headers) {
      for (const { name, value } of cookiesToSet) {
        request.cookies.set(name, value);
      }

      response = NextResponse.next({ request });
      for (const { name, value, options } of cookiesToSet) {
        response.cookies.set(name, value, options);
      }
      for (const [name, value] of Object.entries(headers)) {
        response.headers.set(name, value);
      }
    },
  });

  // Persist refreshed cookies here. getCurrentUser verifies the user in the render.
  await supabase.auth.getSession();
  return response;
}

export const config = {
  matcher: ["/((?!api/|_next/|.*\\.(?:svg|ico|png|jpe?g)$).*)"],
};
