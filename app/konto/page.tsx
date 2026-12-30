import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import StorefrontLoading from "@/app/StorefrontLoading";
import { getCurrentAdmin } from "@/lib/current-admin";
import { getCustomerProfile } from "@/lib/customer-profile";
import { getOrderHistory, ordersPerPage } from "@/lib/order-history";
import { getCurrentUser } from "@/lib/supabase/server";
import { AccountCampaign } from "./AccountCampaign";
import { LoginForm, LogoutButton } from "./AuthForms";
import { OrderHistory } from "./OrderHistory";
import "./account.css";

export const metadata: Metadata = { title: "Konto | Knas & Krisp" };
const pageSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .default("1")
  .transform(Number)
  .pipe(z.int());

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string; page?: string | string[] }>;
}) {
  const { returnTo, page } = await searchParams;
  const destination = returnTo === "/kassa" ? "/kassa" : "/konto";
  const customer = await getCurrentUser();

  if (customer) {
    if (destination === "/kassa") redirect("/kassa");
    const requestedPage = pageSchema.safeParse(page);
    return (
      <Suspense fallback={<StorefrontLoading />}>
        <SignedInAccount
          id={customer.id}
          email={customer.email}
          page={requestedPage.success ? requestedPage.data : null}
        />
      </Suspense>
    );
  }

  return (
    <main className="konto-guest">
      <section className="konto-sign-in">
        <p className="konto-eyebrow">Välkommen tillbaka</p>
        <h1>Logga in</h1>
        <p className="konto-subtitle">Ditt smakförråd väntar.</p>
        <LoginForm returnTo={destination} />
        <p className="konto-registration">
          Ny i krispgänget? <Link href="/konto/skapa-konto">Skapa konto</Link>
        </p>
      </section>
      <AccountCampaign variant="sign-in" />
    </main>
  );
}

async function SignedInAccount({
  id,
  email,
  page,
}: {
  id: string;
  email?: string;
  page: number | null;
}) {
  const [profile, history, admin] = await Promise.all([
    getCustomerProfile(id),
    page === null ? null : getOrderHistory(id, page),
    getCurrentAdmin(),
  ]);
  const firstName = profile?.firstName.trim();
  const greeting = firstName ? `Hej, ${firstName}!` : "Hej, krispälskare!";

  return (
    <main className="konto-account">
      <aside className="konto-panel">
        <span className="konto-initial" aria-hidden="true">
          {firstName?.charAt(0).toUpperCase() || "K"}
        </span>
        <div>
          <p className="konto-greeting">{greeting}</p>
          <p className="konto-panel-email">{email}</p>
        </div>
        <a className="konto-panel-link" href="#order-history-heading">
          Orderhistorik
        </a>
        {admin && (
          <Link className="konto-panel-link" href="/admin">
            Admin
          </Link>
        )}
        <LogoutButton />
      </aside>
      <header className="konto-account-header">
        <p className="konto-eyebrow">Välkommen till ditt förråd</p>
        <h1>Ditt knasförråd.</h1>
      </header>
      <OrderHistory
        orders={history?.orders ?? []}
        page={page}
        pageCount={Math.ceil((history?.totalCount ?? 0) / ordersPerPage)}
      />
    </main>
  );
}
