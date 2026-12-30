import "server-only";
import { sql } from "@/lib/db";

type Category = {
  slug: string;
  name: string;
};

// A catalogue card shows the taste profile, not the description.
export type CatalogueProduct = {
  id: string;
  slug: string;
  name: string;
  tasteProfile: string;
  imagePath: string;
  priceOre: number;
  categoryName: string;
  ratingStars: number;
  reviewCount: number;
  isSoldOut: boolean;
  isLowStock: boolean;
};

// Part of a query: the available bags of product p, its stock minus the bags
// in pending orders, the same rule as checkout. The sum is null when no
// pending order has the product, so coalesce makes it 0.
function availableQuantity() {
  return sql`
    (p.stock - (
      select coalesce(sum(order_items.quantity), 0)
      from public.order_items
      join public.orders on orders.id = order_items.order_id
      where order_items.product_id = p.id
        and orders.status = 'pending'
    ))
  `;
}

// Part of a query: true when product p has no available bags.
function soldOut() {
  return sql`${availableQuantity()} <= 0`;
}

// Part of a query: true when product p has only 1–4 bags left (Fåtal kvar!).
function lowStock() {
  return sql`${availableQuantity()} between 1 and 4`;
}

export async function getCategories() {
  return sql<Category[]>`
    select slug, name
    from public.categories
    order by id
  `;
}

// An empty list means no filter: every product is returned.
export async function getProducts(categorySlugs: string[]) {
  if (categorySlugs.length === 0) {
    return sql<CatalogueProduct[]>`
      select p.id::text as id, p.slug, p.name,
             p.taste_profile as "tasteProfile",
             p.image_path as "imagePath", p.price_ore as "priceOre",
             c.name as "categoryName",
             p.rating_stars as "ratingStars", p.review_count as "reviewCount",
             ${soldOut()} as "isSoldOut",
             ${lowStock()} as "isLowStock"
      from public.products p
      join public.categories c on c.id = p.category_id
      order by p.id
    `;
  }

  return sql<CatalogueProduct[]>`
    select p.id::text as id, p.slug, p.name,
           p.taste_profile as "tasteProfile",
           p.image_path as "imagePath", p.price_ore as "priceOre",
           c.name as "categoryName",
           p.rating_stars as "ratingStars", p.review_count as "reviewCount",
           ${soldOut()} as "isSoldOut",
           ${lowStock()} as "isLowStock"
    from public.products p
    join public.categories c on c.id = p.category_id
    where c.slug in ${sql(categorySlugs)}
    order by p.id
  `;
}

// Up to four products drawn at random for the homepage. Each product is one
// row, so the four are always different flavours.
export async function getFeaturedProducts() {
  return sql<CatalogueProduct[]>`
    select p.id::text as id, p.slug, p.name,
           p.taste_profile as "tasteProfile",
           p.image_path as "imagePath", p.price_ore as "priceOre",
           c.name as "categoryName",
           p.rating_stars as "ratingStars", p.review_count as "reviewCount",
           ${soldOut()} as "isSoldOut",
           ${lowStock()} as "isLowStock"
    from public.products p
    join public.categories c on c.id = p.category_id
    order by random()
    limit 4
  `;
}

// The products with these IDs, in the same order as the IDs, so the search
// results keep their ranking. An ID with no product is left out.
export async function getProductsByIds(ids: string[]) {
  return sql<CatalogueProduct[]>`
    select p.id::text as id, p.slug, p.name,
           p.taste_profile as "tasteProfile",
           p.image_path as "imagePath", p.price_ore as "priceOre",
           c.name as "categoryName",
           p.rating_stars as "ratingStars", p.review_count as "reviewCount",
           ${soldOut()} as "isSoldOut",
           ${lowStock()} as "isLowStock"
    from public.products p
    join public.categories c on c.id = p.category_id
    where p.id::text = any(${ids})
    order by array_position(${ids}, p.id::text)
  `;
}

// What the search needs to know about a product.
export type SearchableProduct = {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  description: string;
  ingredients: string;
  tasteProfile: string;
  priceOre: number;
  stock: number;
};

export async function getSearchableProducts() {
  return sql<SearchableProduct[]>`
    select p.id::text as id, p.name, p.slug,
           c.name as "categoryName", p.description, p.ingredients,
           p.taste_profile as "tasteProfile", p.price_ore as "priceOre",
           p.stock
    from public.products p
    join public.categories c on c.id = p.category_id
    order by p.id
  `;
}

// The same as getSearchableProducts, but only the products with these IDs.
export async function getSearchableProductsByIds(ids: string[]) {
  return sql<SearchableProduct[]>`
    select p.id::text as id, p.name, p.slug,
           c.name as "categoryName", p.description, p.ingredients,
           p.taste_profile as "tasteProfile", p.price_ore as "priceOre",
           p.stock
    from public.products p
    join public.categories c on c.id = p.category_id
    where p.id::text = any(${ids})
  `;
}

// A Smakguiden card: the category and the names of its products.
type GuideCategory = Category & {
  description: string;
  productNames: string[];
};

// Every category with its product names. The left join keeps a category
// without products, and the filter turns its list into an empty array.
export async function getFlavourGuide() {
  return sql<GuideCategory[]>`
    select c.slug, c.name, c.description,
           coalesce(
             array_agg(p.name order by p.id) filter (where p.id is not null),
             '{}'
           ) as "productNames"
    from public.categories c
    left join public.products p on p.category_id = c.id
    group by c.id
    order by c.id
  `;
}

// The product page also needs the category slug for its breadcrumb link,
// the description, and the ingredients for Vad finns i?.
type ProductDetails = CatalogueProduct & {
  categorySlug: string;
  description: string;
  ingredients: string;
};

// One product for its page, or null when no product has that slug.
export async function getProductBySlug(slug: string) {
  const rows = await sql<ProductDetails[]>`
    select p.id::text as id, p.slug, p.name, p.description,
           p.image_path as "imagePath", p.price_ore as "priceOre",
           c.name as "categoryName", c.slug as "categorySlug",
           p.rating_stars as "ratingStars", p.review_count as "reviewCount",
           p.ingredients, p.taste_profile as "tasteProfile",
           ${soldOut()} as "isSoldOut",
           ${lowStock()} as "isLowStock"
    from public.products p
    join public.categories c on c.id = p.category_id
    where p.slug = ${slug}
  `;
  return rows[0] ?? null;
}

// Up to four other products for Mer knas åt folket. The current product is
// left out. Products in the same category sort first (true before false), and
// other flavours fill the remaining spaces.
export async function getRelatedProducts(
  productId: string,
  categorySlug: string,
) {
  return sql<CatalogueProduct[]>`
    select p.id::text as id, p.slug, p.name,
           p.taste_profile as "tasteProfile",
           p.image_path as "imagePath", p.price_ore as "priceOre",
           c.name as "categoryName",
           p.rating_stars as "ratingStars", p.review_count as "reviewCount",
           ${soldOut()} as "isSoldOut",
           ${lowStock()} as "isLowStock"
    from public.products p
    join public.categories c on c.id = p.category_id
    where p.id::text <> ${productId}
    order by (c.slug = ${categorySlug}) desc, p.id
    limit 4
  `;
}

// What a cart line needs. checkout reads id, name and priceOre.
// availableQuantity is how many bags can still be bought.
export type CartProduct = {
  id: string;
  slug: string;
  name: string;
  imagePath: string;
  priceOre: number;
  categoryName: string;
  availableQuantity: number;
};

// The current products for these IDs. An ID with no product is simply left
// out. Comparing as text means an ID like "abc" matches nothing instead of
// making the query fail.
export async function getCartProducts(ids: string[]) {
  return sql<CartProduct[]>`
    select p.id::text as id, p.slug, p.name,
           p.image_path as "imagePath", p.price_ore as "priceOre",
           c.name as "categoryName",
           -- The sum is a bigint, which postgres.js returns as text,
           -- so ::int makes it a number.
           ${availableQuantity()}::int as "availableQuantity"
    from public.products p
    join public.categories c on c.id = p.category_id
    where p.id::text in ${sql(ids)}
    order by p.id
  `;
}
