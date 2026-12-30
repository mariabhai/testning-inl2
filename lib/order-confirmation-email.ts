import "server-only";
import { formatPrice } from "@/lib/format-price";

export type ConfirmationDetails = {
  orderNumber: string;
  name: string;
  streetAddress: string;
  postalCode: string;
  city: string;
  shippingOre: number;
};

export type ConfirmationItem = {
  name: string;
  quantity: number;
  unitPriceOre: number;
};

// From the storefront palette in docs/design/design-system.md.
const cobalt = "#1736d2";
const ink = "#141414";
const cream = "#fff9e9";
const lime = "#c8ff38";
const sand = "#f3e9ce";
const fonts = "'DM Sans', Arial, sans-serif";
const displayFonts = "'Archivo Black', 'Arial Black', Arial, sans-serif";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderOrderConfirmation(
  order: ConfirmationDetails,
  items: ConfirmationItem[],
) {
  const subject = `Tack för din beställning! Order #${order.orderNumber}`;
  const heading = "Tack för ditt knas!";
  const orderLabel = `Order #${order.orderNumber}`;
  const greeting = `Hej ${order.name}!`;
  const intro = "Din beställning är betald. Här är ditt krispiga kap.";
  const tagline = "Oväntad smak. Oblygt krisp.";
  const address = [
    order.name,
    order.streetAddress,
    `${order.postalCode} ${order.city}`,
  ];
  const shipping = formatPrice(order.shippingOre);
  const lines = items.map((item) => ({
    name: item.name,
    quantity: item.quantity,
    amountOre: item.quantity * item.unitPriceOre,
  }));
  const total = formatPrice(
    lines.reduce((sum, line) => sum + line.amountOre, order.shippingOre),
  );
  const rows = lines.map(
    (line) => `<tr>
      <th scope="row" align="left" style="border-top:1px solid ${sand};padding:12px 8px 12px 0;font-weight:700;overflow-wrap:anywhere;">
        ${escapeHtml(line.name)}<br>
        <span style="font-size:14px;font-weight:400;">Antal: ${line.quantity}</span>
      </th>
      <td align="right" style="border-top:1px solid ${sand};padding:12px 0;white-space:nowrap;">${formatPrice(line.amountOre)}</td>
    </tr>`,
  );

  const html = `<!doctype html>
<html lang="sv">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:${cream};color:${ink};font-family:${fonts};">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${cream}">
    <tr>
      <td align="center" style="padding:16px 12px;">
        <!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;border:2px solid ${ink};">
          <tr>
            <td bgcolor="${cobalt}" style="padding:24px;color:${cream};">
              <p style="margin:0 0 16px;font-family:${displayFonts};font-size:16px;font-weight:900;line-height:20px;">KNAS &amp; KRISP</p>
              <h1 style="margin:0;font-family:${displayFonts};font-size:36px;font-weight:900;line-height:40px;">${heading}</h1>
            </td>
          </tr>
          <tr>
            <td bgcolor="${lime}" style="padding:10px 24px;border-top:2px solid ${ink};border-bottom:2px solid ${ink};font-size:15px;font-weight:700;line-height:22px;">${escapeHtml(orderLabel)} &middot; Betald</td>
          </tr>
          <tr>
            <td bgcolor="${cream}" style="padding:24px;font-size:16px;line-height:24px;">
              <p style="margin:0 0 4px;overflow-wrap:anywhere;"><strong>${escapeHtml(greeting)}</strong></p>
              <p style="margin:0 0 24px;">${intro}</p>

              <h2 style="margin:0 0 8px;font-family:${displayFonts};font-size:22px;line-height:28px;">Ditt kap</h2>
              <table width="100%" cellspacing="0" cellpadding="0" style="font-size:16px;line-height:24px;">
                <thead>
                  <tr>
                    <th scope="col" align="left" style="padding:0 8px 8px 0;font-size:14px;">Smak</th>
                    <th scope="col" align="right" style="padding:0 0 8px;font-size:14px;">Belopp</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows.join("\n")}
                  <tr>
                    <th scope="row" align="left" style="border-top:1px solid ${sand};padding:12px 8px 12px 0;font-weight:400;">Frakt</th>
                    <td align="right" style="border-top:1px solid ${sand};padding:12px 0;white-space:nowrap;">${shipping}</td>
                  </tr>
                  <tr>
                    <th scope="row" align="left" style="border-top:2px solid ${ink};padding:12px 8px 0 0;font-size:18px;">Totalt</th>
                    <td align="right" style="border-top:2px solid ${ink};padding:12px 0 0;font-size:18px;font-weight:700;white-space:nowrap;">${total}</td>
                  </tr>
                </tbody>
              </table>

              <h2 style="margin:24px 0 8px;font-family:${displayFonts};font-size:22px;line-height:28px;">Leveransadress</h2>
              <p style="margin:0;overflow-wrap:anywhere;">${address.map(escapeHtml).join("<br>")}</p>
            </td>
          </tr>
          <tr>
            <td bgcolor="${ink}" style="padding:16px 24px;color:${cream};font-size:14px;line-height:22px;">${tagline}</td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    "Knas och Krisp",
    heading,
    `${orderLabel} · Betald`,
    "",
    greeting,
    intro,
    "",
    "Ditt kap",
    ...lines.map(
      (line) =>
        `${line.name} × ${line.quantity} — ${formatPrice(line.amountOre)}`,
    ),
    `Frakt: ${shipping}`,
    `Totalt: ${total}`,
    "",
    "Leveransadress",
    ...address,
    "",
    tagline,
  ].join("\n");

  return { subject, html, text };
}
