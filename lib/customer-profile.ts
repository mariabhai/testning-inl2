import "server-only";
import { sql } from "@/lib/db";

type CustomerProfile = {
  firstName: string;
  lastName: string;
  phone: string;
  streetAddress: string;
  postalCode: string;
  city: string;
};

// Only pass the user ID verified for the current request.
export async function getCustomerProfile(userId: string) {
  const [profile] = await sql<CustomerProfile[]>`
    select first_name as "firstName", last_name as "lastName", phone,
           street_address as "streetAddress", postal_code as "postalCode", city
    from public.profiles
    where user_id = ${userId}
  `;

  return profile ?? null;
}
