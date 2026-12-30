type ProductRatingProps = {
  stars: number;
  reviewCount: number;
  // "card" shows ★ (4) · 12 recensioner.
  // "details" shows ★★★★☆ 4,0 (12 krispälskare).
  variant: "card" | "details";
};

// The preset rating, read from the same values on cards and product details.
// Screen readers hear "4 av 5 stjärnor" instead of the star characters.
export default function ProductRating({
  stars,
  reviewCount,
  variant,
}: ProductRatingProps) {
  const label = `${stars} av 5 stjärnor`;

  if (variant === "card") {
    return (
      <p className="product-rating">
        <span role="img" aria-label={label}>
          {`★ (${stars})`}
        </span>
        {` · ${reviewCount} recensioner`}
      </p>
    );
  }

  // The average with one decimal, in Swedish: 4 → "4,0".
  const average = stars.toLocaleString("sv-SE", { minimumFractionDigits: 1 });

  return (
    <p className="product-rating">
      <span role="img" aria-label={label}>
        {"★".repeat(stars) + "☆".repeat(5 - stars)}
      </span>
      {` ${average} (${reviewCount} krispälskare)`}
    </p>
  );
}
