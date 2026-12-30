import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { z } from "zod";
import PageControls from "@/app/PageControls";
import ProductCard from "@/app/ProductCard";
import StorefrontLoading from "@/app/StorefrontLoading";
import {
  type CatalogueProduct,
  getCategories,
  getProducts,
} from "@/lib/products";
import "../catalogue.css";
import "../storefront-state.css";

export const metadata: Metadata = {
  title: "Alla smaker · Knas & Krisp",
};

const cardsPerPage = 8;
// A whole number from 1. No page means 1.
const pageSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .default("1")
  .transform(Number);

// The query part of a catalogue address, such as "?kategori=hett&page=2", or
// "" for page 1 of every flavour. Page 1 has no page in it.
function catalogueQuery(slugs: string[], page: number) {
  const params = new URLSearchParams();
  for (const slug of slugs) {
    params.append("kategori", slug);
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  return params.size === 0 ? "" : `?${params}`;
}

export default function Catalogue(props: PageProps<"/produkter">) {
  return (
    <Suspense fallback={<StorefrontLoading />}>
      <CatalogueContent {...props} />
    </Suspense>
  );
}

async function CatalogueContent({ searchParams }: PageProps<"/produkter">) {
  const { kategori, page: requestedPage } = await searchParams;
  // ?kategori=hett gives a string, ?kategori=hett&kategori=umami an array.
  const requested =
    typeof kategori === "string" ? [kategori] : (kategori ?? []);

  const categories = await getCategories();
  // Unknown values are ignored, so a link with only unknown ones shows everything.
  const selected = categories
    .map((category) => category.slug)
    .filter((slug) => requested.includes(slug));
  const products = await getProducts(selected);

  const pageCount = Math.ceil(products.length / cardsPerPage);
  const parsedPage = pageSchema.safeParse(requestedPage);
  // null when the page doesn't exist. A filter without matches has no pages,
  // but its page 1 still exists and shows the empty message.
  const page =
    parsedPage.success && parsedPage.data <= Math.max(pageCount, 1)
      ? parsedPage.data
      : null;

  // A pill's link turns its own category on or off and keeps the others.
  // It opens page 1 of the new selection.
  function toggleHref(slug: string) {
    const next = selected.includes(slug)
      ? selected.filter((selectedSlug) => selectedSlug !== slug)
      : [...selected, slug];
    return `/produkter${catalogueQuery(next, 1)}`;
  }

  return (
    <main>
      <section className="catalogue-heading">
        <p className="catalogue-eyebrow">Välj ditt knas</p>
        <h1>
          Alla smaker.
          <span className="catalogue-headline-accent">Inget trams.</span>
        </h1>
        <p className="catalogue-tagline">Oväntad smak. Oblygt krisp.</p>
      </section>

      <nav className="catalogue-filters" aria-label="Filtrera efter smak">
        <p className="catalogue-label">Filtrera efter smak</p>
        <ul>
          <li>
            <Link
              href="/produkter"
              className="filter-pill"
              aria-current={selected.length === 0 ? "true" : undefined}
            >
              Alla produkter
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                href={toggleHref(category.slug)}
                className="filter-pill"
                aria-current={
                  selected.includes(category.slug) ? "true" : undefined
                }
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="catalogue-products">
        {page === null ? (
          <div className="catalogue-empty">
            <h2>Den sidan finns inte.</h2>
            <Link
              href={`/produkter${catalogueQuery(selected, 1)}`}
              className="storefront-state__action"
            >
              Till första sidan
            </Link>
          </div>
        ) : (
          <CataloguePage
            products={products}
            selected={selected}
            page={page}
            pageCount={pageCount}
          />
        )}
      </section>
    </main>
  );
}

// One page of cards, with the count of every matching flavour above them and
// the page controls below. Without matches, the empty message instead.
function CataloguePage({
  products,
  selected,
  page,
  pageCount,
}: {
  products: CatalogueProduct[];
  selected: string[];
  page: number;
  pageCount: number;
}) {
  const count = (
    <p className="catalogue-summary catalogue-label">
      {`${products.length} ${products.length === 1 ? "smak" : "smaker"}`}
    </p>
  );

  if (products.length === 0) {
    return (
      <>
        {count}
        <div className="catalogue-empty">
          <h2>Inga smaker matchar ditt filter.</h2>
          <p>Välj andra kategorier eller visa hela sortimentet.</p>
          <Link href="/produkter" className="filter-pill">
            Alla produkter
          </Link>
        </div>
      </>
    );
  }

  const pageProducts = products.slice(
    (page - 1) * cardsPerPage,
    page * cardsPerPage,
  );
  // The cards' links carry the selection and the page, so Tillbaka on the
  // product page returns to this page of the list.
  const linkQuery = catalogueQuery(selected, page);

  return (
    <>
      {count}
      <ul className="product-grid">
        {pageProducts.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} linkQuery={linkQuery} />
          </li>
        ))}
      </ul>
      <PageControls
        page={page}
        pageCount={pageCount}
        pageHref={(target) => `/produkter${catalogueQuery(selected, target)}`}
      />
    </>
  );
}
