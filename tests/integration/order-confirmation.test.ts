import { afterEach, expect, it, vi } from "vitest";
import { sql } from "../../lib/db";
import { sendOrderConfirmation } from "../../lib/send-order-confirmation";

vi.mock("server-only", () => ({}));
vi.mock("../../lib/db", () => ({ sql: vi.fn() }));

afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("skickar en bekräftelse med rätt mottagare och totalsumma", async () => {
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("EMAIL_FROM", "butik@example.com");
  vi.mocked(sql)
    .mockResolvedValueOnce([
      {
        orderNumber: "42",
        name: "Kim Test",
        email: "kund@example.com",
        streetAddress: "Testvägen 1",
        postalCode: "123 45",
        city: "Teststad",
        shippingOre: 4900,
      },
    ])
    .mockResolvedValueOnce([
      { name: "Testlime", quantity: 2, unitPriceOre: 4900 },
    ])
    .mockResolvedValueOnce([]);

  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValue(new Response(null, { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);

  await sendOrderConfirmation("42");

  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [[url, options]] = fetchMock.mock.calls;
  expect(url).toBe("https://api.resend.com/emails");
  expect(options?.method).toBe("POST");
  expect(JSON.parse(String(options?.body))).toMatchObject({
    to: "kund@example.com",
    subject: "Tack för din beställning! Order #42",
    text: expect.stringContaining("Totalt: 147 kr"),
  });
});
