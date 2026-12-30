import type { Metadata } from "next";
import Link from "next/link";
import { getFlavourGuide } from "@/lib/products";
import "../editorial.css";

// Read the database on every request, so the product lists stay current.
// Without this, Next.js builds the page once at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Smakguiden · Knas & Krisp",
};

// Colour and short label per category, from docs/design/design-system.md.
// A category that is not listed here gets a plain card.
const looks: Record<string, { colour: string; label: string }> = {
  "sott-salt": {
    colour: "var(--flavour-sweet-salty)",
    label: "Mjukt + oväntat",
  },
  hett: { colour: "var(--flavour-hot)", label: "Sting + eld" },
  syrligt: { colour: "var(--flavour-sour)", label: "Piggt + krispigt" },
  umami: { colour: "var(--flavour-umami)", label: "Djupt + fylligt" },
  "vilda-kort": { colour: "var(--flavour-wild)", label: "Knasigt + modigt" },
};

export default async function FlavourGuide() {
  const categories = await getFlavourGuide();

  return (
    <main>
      <section className="editorial-hero editorial-hero-split">
        <div>
          <p className="editorial-eyebrow">Hitta din nya favorit</p>
          <h1>
            Vilket knas{" "}
            <span className="guide-headline-accent">passar dig</span>?
          </h1>
        </div>
        <p className="editorial-hero-tagline">Fem världar. Massor av krisp.</p>
      </section>

      <ol className="guide-cards">
        {categories.map((category, index) => {
          const look = looks[category.slug];
          return (
            <li
              key={category.slug}
              className="guide-card"
              style={look ? { background: look.colour } : undefined}
            >
              <p className="guide-card-top">
                <span>{String(index + 1).padStart(2, "0")}</span>
                {look && <span>{look.label}</span>}
              </p>
              <h2>{category.name}</h2>
              <p className="guide-card-description">{category.description}</p>
              <p className="editorial-eyebrow">I kategorin</p>
              <p className="guide-card-products">
                {category.productNames.length > 0
                  ? category.productNames.join(" · ")
                  : "Inga smaker än"}
              </p>
              <Link
                href={`/produkter?kategori=${encodeURIComponent(category.slug)}`}
                className="editorial-link"
              >
                {`Se ${category.name} `}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          );
        })}
      </ol>

      <section className="guide-closing">
        <div>
          <h2>Fortfarande osäker?</h2>
          <p>Utforska alla smaker och hitta ditt eget knas.</p>
        </div>
        <Link href="/produkter" className="editorial-link editorial-link-lime">
          Se hela katalogen <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  );
}
