// npm run search:index fills Algolia with the products in the database.
import { sql } from "@/lib/db";
import { indexAllProducts } from "@/lib/integrations/search";
import { getSearchableProducts } from "@/lib/products";

try {
  const products = await getSearchableProducts();
  await indexAllProducts(products);
  console.log(
    `Sent ${products.length} products to Algolia. It can take a few minutes before search shows them.`,
  );
} finally {
  // Close the connection, or the command never finishes.
  await sql.end();
}
