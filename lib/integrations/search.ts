import "server-only";
import { algoliasearch } from "algoliasearch";
import type { SearchableProduct } from "@/lib/products";

// The search adapter: the only file that talks to Algolia. Algolia holds a
// copy of the products for searching. The database still decides the price
// and the stock, so a search only returns product IDs.

const hitsPerPage = 8;

export type SearchResult = {
  productIds: string[];
  productCount: number;
  pageCount: number;
};

// The value of an environment variable, or an error that names it.
function getVariable(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required to use Algolia.`);
  return value;
}

function getClient(apiKeyName: string) {
  const appId = getVariable("ALGOLIA_APP_ID");
  const indexName = getVariable("ALGOLIA_INDEX_NAME");
  const apiKey = getVariable(apiKeyName);

  // Milliseconds. The client tries Algolia's other servers after a timeout,
  // and waits longer each time, so the search limits are short.
  const client = algoliasearch(appId, apiKey, {
    timeouts: { connect: 500, read: 500, write: 5000 },
  });
  return { client, indexName };
}

// One page of matches, best first. page counts from 1, but Algolia counts
// from 0. Throws when Algolia doesn't answer or the key is wrong.
export async function searchProducts(
  term: string,
  page: number,
): Promise<SearchResult> {
  const { client, indexName } = getClient("ALGOLIA_SEARCH_API_KEY");
  const result = await client.searchSingleIndex({
    indexName,
    searchParams: {
      query: term,
      page: page - 1,
      hitsPerPage,
      attributesToRetrieve: [],
    },
  });

  return {
    productIds: result.hits.map((hit) => hit.objectID),
    productCount: result.nbHits ?? 0,
    pageCount: result.nbPages ?? 0,
  };
}

// A product as Algolia saves it. Algolia calls a record's ID objectID.
function toRecord({ id, ...product }: SearchableProduct) {
  return { objectID: id, ...product };
}

// Saves these products in Algolia, and replaces the records they already have.
// Like indexAllProducts, it doesn't wait until search shows the change.
export async function saveProductsToSearch(products: SearchableProduct[]) {
  const { client, indexName } = getClient("ALGOLIA_WRITE_API_KEY");
  await client.saveObjects({ indexName, objects: products.map(toRecord) });
}

// Sends the search settings and these products to Algolia, and removes every
// other record. npm run search:index reads all products and passes them here.
// Algolia answers as soon as it has received them, and throws if the key is
// wrong. It can take a few minutes before search shows the change.
export async function indexAllProducts(products: SearchableProduct[]) {
  const { client, indexName } = getClient("ALGOLIA_WRITE_API_KEY");

  await client.setSettings({
    indexName,
    indexSettings: {
      // The order is the ranking: a match in the name comes first.
      searchableAttributes: [
        "name",
        "categoryName",
        "tasteProfile",
        "description",
        "ingredients",
      ],
      // Misspelt words only match when nothing matches exactly, so "sill"
      // doesn't also find "till".
      typoTolerance: "min",
    },
  });

  // One batch empties the index and fills it again.
  await client.batch({
    indexName,
    batchWriteParams: {
      requests: [
        { action: "clear", body: {} },
        ...products.map((product) => ({
          action: "addObject" as const,
          body: toRecord(product),
        })),
      ],
    },
  });
}
