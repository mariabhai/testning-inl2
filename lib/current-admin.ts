import "server-only";

import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/supabase/server";

export async function getCurrentAdmin() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [admin] = await sql`
    select user_id from public.admins where user_id = ${user.id}
  `;

  return admin ? user : null;
}
