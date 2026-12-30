import { getCustomerProfile } from "@/lib/customer-profile";
import { getCurrentUser } from "@/lib/supabase/server";
import Checkout from "./Checkout";
import "./checkout.css";

export default async function CheckoutPage() {
  const customer = await getCurrentUser();
  const profile = customer ? await getCustomerProfile(customer.id) : null;
  const initialContact = {
    name: profile ? `${profile.firstName} ${profile.lastName}` : "",
    email: customer?.email ?? "",
    phone: profile?.phone ?? "",
    streetAddress: profile?.streetAddress ?? "",
    postalCode: profile?.postalCode ?? "",
    city: profile?.city ?? "",
  };
  return (
    <main className="checkout-page">
      <Checkout
        initialContact={initialContact}
        accountEmail={customer?.email ?? null}
      />
    </main>
  );
}
