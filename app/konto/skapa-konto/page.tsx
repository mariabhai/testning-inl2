import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { AccountCampaign } from "../AccountCampaign";
import { RegistrationForm } from "./RegistrationForm";
import "../account.css";

export const metadata: Metadata = { title: "Skapa konto | Knas & Krisp" };

export default async function RegistrationPage() {
  if (await getCurrentUser()) redirect("/konto");

  return (
    <main className="konto-guest">
      <section className="konto-sign-in">
        <p className="konto-eyebrow">Välkommen till krispgänget</p>
        <h1>Skapa konto</h1>
        <p className="konto-subtitle">Mer knas börjar här.</p>
        <RegistrationForm />
        <p className="konto-registration">
          Har du redan konto? <Link href="/konto">Logga in</Link>
        </p>
        <p className="konto-registration-note">
          När kontot har skapats loggas du in direkt.
        </p>
      </section>
      <AccountCampaign />
    </main>
  );
}
