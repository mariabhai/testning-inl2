import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { z } from "zod";
import PageControls from "@/app/PageControls";
import ProductCard from "@/app/ProductCard";
import StorefrontLoading from "@/app/StorefrontLoading";
import { type SearchResult, searchProducts } from "@/lib/integrations/search";
import { getProductsByIds } from "@/lib/products";
import "../catalogue.css";
import "../storefront-state.css";
import "./search.css";

export const metadata: Metadata = {
  title: "Sökresultat · Knas & Krisp",
};

const termSchema = z.string().trim().min(1);
// A whole number from 1 to 999. No page means 1. Algolia never gives more than
// 1000 matches, so a longer number can't be a page, and would be an error there.
const pageSchema = z
  .string()
  .regex(/^[1-9]\d{0,2}$/)
  .default("1")
  .transform(Number);

export default async function SearchPage({ searchParams }: PageProps<"/sok">) {
  const params = await searchParams;
  const term = termSchema.safeParse(params.q);
  const page = pageSchema.safeParse(params.page);

  if (!term.success) {
    redirect("/produkter");
  }

  return (
    <Suspense fallback={<StorefrontLoading />}>
      <main>
        <section className="catalogue-heading">
          <h1 className="search-heading">
            Sökresultat för "<span className="search-term">{term.data}</span>"
          </h1>
        </section>
        <section className="catalogue-products search-results">
          {page.success ? (
            <SearchResults term={term.data} page={page.data} />
          ) : (
            <PageNotFound term={term.data} />
          )}
        </section>
      </main>
    </Suspense>
  );
}

async function SearchResults({ term, page }: { term: string; page: number }) {
  let result: SearchResult;
  try {
    result = await searchProducts(term, page);
  } catch (error) {
    console.error("Search failed:", error);
    return (
      <Message
        text="Sökningen krånglar just nu. Bläddra bland alla smaker istället."
        href="/produkter"
      >
        Alla smaker
      </Message>
    );
  }

  const { productIds, productCount, pageCount } = result;

  // A search without matches has no pages, but its page 1 still exists.
  if (page > Math.max(pageCount, 1)) {
    return <PageNotFound term={term} />;
  }
  if (productCount === 0) {
    return (
      <Message text={`Inga smaker matchade "${term}".`} href="/produkter">
        Alla smaker
      </Message>
    );
  }

  const products = await getProductsByIds(productIds);
  // The cards' links carry the search, so Tillbaka on the product page
  // returns to this page of results.
  const linkQuery = `?${new URLSearchParams({ fran: "sok", q: term, page: String(page) })}`;

  return (
    <>
      <p className="catalogue-summary catalogue-label">
        {`${productCount} ${productCount === 1 ? "smak" : "smaker"}`}
      </p>
      <ul className="product-grid">
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} linkQuery={linkQuery} />
          </li>
        ))}
      </ul>
      <PageControls
        page={page}
        pageCount={pageCount}
        pageHref={(target) =>
          `/sok?${new URLSearchParams({ q: term, page: String(target) })}`
        }
      />
    </>
  );
}

function PageNotFound({ term }: { term: string }) {
  return (
    <Message
      text="Den sidan finns inte."
      href={`/sok?${new URLSearchParams({ q: term })}`}
    >
      Till första sidan
    </Message>
  );
}

// A message in place of the cards, with one link onwards. The link looks like
// the lime buttons on the 404 and error pages.
function Message({
  text,
  href,
  children,
}: {
  text: string;
  href: string;
  children: ReactNode;
}) {
  return (
    <div className="catalogue-empty">
      <h2>{text}</h2>
      <Link href={href} className="storefront-state__action">
        {children}
      </Link>
    </div>
  );
}
