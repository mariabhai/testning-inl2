import Image from "next/image";
import Link from "next/link";
import CardAddButton from "@/app/cart/CardAddButton";
import ProductRating from "@/app/ProductRating";
import { formatPrice } from "@/lib/format-price";
import type { CatalogueProduct } from "@/lib/products";

// One product card, used by Alla smaker, the homepage and Mer knas åt folket.
// linkQuery tells the product page where the shopper came from, so its
// Tillbaka link can return there, for example "?fran=hem".
// A button can't sit inside a link, so the + comes after the link and the
// CSS places it on the price row.
export default function ProductCard({
  product,
  linkQuery = "",
}: {
  product: CatalogueProduct;
  linkQuery?: string;
}) {
  return (
    <article className="product-card">
      <Link
        href={`/produkter/${product.slug}${linkQuery}`}
        className="product-card-link"
      >
        <div className="product-card-media">
          <Image src={product.imagePath} alt="" width={158} height={220} />
          {product.isSoldOut && (
            <p className="sold-out-label">Slutknaprad – snart tillbaka!</p>
          )}
        </div>
        {/* The category on the left, the rating on the right. */}
        <div className="product-card-meta">
          <p className="catalogue-label">{product.categoryName}</p>
          <ProductRating
            stars={product.ratingStars}
            reviewCount={product.reviewCount}
            variant="card"
          />
        </div>
        <h2>{product.name}</h2>
        <p className="product-card-description">{product.tasteProfile}</p>
        <p className="product-card-price">{formatPrice(product.priceOre)}</p>
      </Link>
      <CardAddButton
        productId={product.id}
        productName={product.name}
        isSoldOut={product.isSoldOut}
        isLowStock={product.isLowStock}
      />
    </article>
  );
}
