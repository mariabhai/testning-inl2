import { afterEach, expect, it, vi } from "vitest";
import { POST } from "../../app/api/orders/route";

vi.mock("../../lib/db", () => ({
  sql: Object.assign(vi.fn(), {
    begin: vi.fn().mockResolvedValue({
      orderNumber: "42",
      lines: [],
      shippingOre: 4900,
    }),
  }),
}));

vi.mock("../../lib/supabase/server", () => ({
  getCurrentUser: vi
    .fn()
    .mockResolvedValue({ id: "test-user", email: "kund@example.com" }),
}));

vi.mock("../../lib/integrations/payment", () => ({
  startPayment: vi.fn().mockResolvedValue({
    sessionId: "test-session",
    clientSecret: "test-client-secret",
  }),
}));

afterEach(() => vi.unstubAllEnvs());

it.each([
  ["vanligt blanksteg", "070 123 45 67"],
  ["hårt blanksteg", "070\u00a0123 45 67"],
])("godkänner ett mobilnummer med %s i kassan", async (_, phone) => {
  vi.stubEnv("GUEST_ORDER_SECRET", "test-only");

  const response = await POST(
    new Request("http://localhost/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId: "1", quantity: 1 }],
        contact: {
          name: "Kim Test",
          email: "kund@example.com",
          phone,
          streetAddress: "Testvägen 1",
          postalCode: "123 45",
          city: "Teststad",
        },
      }),
    }),
  );

  expect({ status: response.status, body: await response.json() }).toEqual({
    status: 201,
    body: { orderNumber: "42", clientSecret: "test-client-secret" },
  });
});
