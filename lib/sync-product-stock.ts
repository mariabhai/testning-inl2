import "server-only";
import { saveProductsToSearch } from "@/lib/integrations/search";
import { getSearchableProductsByIds } from "@/lib/products";

// Call this after the stock has changed and the transaction is done. It sends
// the products' current rows to Algolia, so search gets the same stock as the
// database. It throws if Algolia doesn't accept them, and the caller logs it.
// npm run search:index then repairs the search.
export async function syncProductStock(productIds: string[]) {
  const products = await getSearchableProductsByIds(productIds);
  await saveProductsToSearch(products);
}
