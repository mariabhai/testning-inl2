import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/app/cart/AddToCartButton";
import ProductCard from "@/app/ProductCard";
import ProductRating from "@/app/ProductRating";
import { formatPrice } from "@/lib/format-price";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { freeShippingFromOre, shippingFeeOre } from "@/lib/shipping";
import "../../catalogue.css";
import "./product.css";

export default async function ProductPage({
  params,
  searchParams,
}: PageProps<"/produkter/[slug]">) {
  const { slug } = await params;
  // Where the shopper came from: ?fran=hem from the homepage, ?fran=sok with
  // the search term and page from search, or the catalogue's ?kategori=
  // selections and page. None of them means Alla smaker.
  const { fran, kategori, q, page } = await searchParams;
  const categories =
    typeof kategori === "string" ? [kategori] : (kategori ?? []);
  const selection = new URLSearchParams();
  for (const categorySlug of categories) {
    selection.append("kategori", categorySlug);
  }
  if (typeof page === "string") {
    selection.set("page", page);
  }
  // The related cards pass linkQuery on, so Tillbaka keeps its target.
  // Tillbaka only ever points at /, /sok or /produkter, never at another site.
  let linkQuery = "";
  let backHref = "/produkter";
  if (fran === "hem") {
    linkQuery = "?fran=hem";
    backHref = "/";
  } else if (fran === "sok" && typeof q === "string") {
    const search = new URLSearchParams({ q });
    if (typeof page === "string") {
      search.set("page", page);
    }
    linkQuery = `?fran=sok&${search}`;
    backHref = `/sok?${search}`;
  } else if (selection.size > 0) {
    linkQuery = `?${selection}`;
    backHref = `/produkter${linkQuery}`;
  }

  const product = await getProductBySlug(slug);

  // Shows not-found.tsx with status 404.
  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.id, product.categorySlug);

  return (
    <main>
      {/* The breadcrumb on the left and Tillbaka on the right, on one row. */}
      <div className="product-topbar">
        <nav className="breadcrumb" aria-label="Du är här">
          <ol>
            <li>
              <Link href="/produkter">Butik</Link>
            </li>
            <li>
              <Link href={`/produkter?kategori=${product.categorySlug}`}>
                {product.categoryName}
              </Link>
            </li>
            <li>
              <span aria-current="page">{product.name}</span>
            </li>
          </ol>
        </nav>

        <p className="back-link">
          <Link href={backHref}>
            <span aria-hidden="true">←</span> Tillbaka
          </Link>
        </p>
      </div>

      <div className="product-page">
        <div className="product-media" data-product={product.slug}>
          <Image
            src={product.imagePath}
            alt={`Påsen ${product.name}`}
            width={316}
            height={440}
            priority
          />
        </div>

        <section className="product-details">
          <p className="product-category">{product.categoryName}</p>
          <h1>{product.name}</h1>
          <ProductRating
            stars={product.ratingStars}
            reviewCount={product.reviewCount}
            variant="details"
          />
          <p className="product-description">{product.description}</p>
          <p className="product-price">{formatPrice(product.priceOre)}</p>
          {product.isSoldOut && (
            <p className="sold-out-label">Slutknaprad – snart tillbaka!</p>
          )}
          <AddToCartButton
            productId={product.id}
            isSoldOut={product.isSoldOut}
            isLowStock={product.isLowStock}
          />

          {/* <details> opens and closes without any JavaScript.
              Vad finns i? starts open, Frakt & färskhet starts closed. */}
          <div className="product-info">
            <details open>
              <summary>Vad finns i?</summary>
              <h2>Ingredienser</h2>
              <p>{product.ingredients}</p>
              <h2>Smakprofil</h2>
              <p>{product.tasteProfile}</p>
            </details>
            <details>
              <summary>Frakt &amp; färskhet</summary>
              <p>Förvara påsen torrt och svalt.</p>
              <p>
                {`Frakt ${formatPrice(shippingFeeOre)} under ${formatPrice(freeShippingFromOre)}. `}
                {`Fri frakt från ${formatPrice(freeShippingFromOre)}.`}
              </p>
            </details>
          </div>
        </section>
      </div>

      {related.length > 0 && (
        <section className="related" aria-labelledby="related-heading">
          <h2 id="related-heading">Mer knas åt folket</h2>
          <ul className="product-grid">
            {related.map((relatedProduct) => (
              <li key={relatedProduct.id}>
                <ProductCard product={relatedProduct} linkQuery={linkQuery} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
