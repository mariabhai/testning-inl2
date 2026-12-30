import { beforeEach, expect, it, vi } from "vitest";
import { GET } from "../../app/api/cart/route";
import { getCartProducts } from "../../lib/products";

vi.mock("../../lib/products", () => ({
  getCartProducts: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getCartProducts).mockReset();
});

it("returnerar produkten som finns och markerar den som saknas", async () => {
  const product = {
    id: "1",
    slug: "test-lime",
    name: "Testlime",
    imagePath: "/products/limelarm.svg",
    priceOre: 4900,
    categoryName: "Syrligt",
    availableQuantity: 3,
  };
  vi.mocked(getCartProducts).mockResolvedValue([product]);

  const request = new Request(
    "http://localhost/api/cart?productId=1&productId=2",
  );
  const response = await GET(request);

  expect(getCartProducts).toHaveBeenCalledWith(["1", "2"]);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    products: [product],
    unavailableProductIds: ["2"],
  });
});

it("avvisar ett ogiltigt produkt-ID innan produkter hämtas", async () => {
  const request = new Request(
    "http://localhost/api/cart?productId=1&productId=abc",
  );
  const response = await GET(request);

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({
    error: "Kontrollera produkterna i din varukorg.",
  });
  expect(getCartProducts).not.toHaveBeenCalled();
});
