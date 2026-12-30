import { createHmac, timingSafeEqual } from "node:crypto";

// A guest order's confirmation opens only in the browser that started its
// payment. That browser gets this cookie, signed with a server-only secret.
export const guestOrderCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/kassa/bekraftelse",
  maxAge: 60 * 60 * 24 * 7,
};

export function hasGuestOrderSecret() {
  return Boolean(process.env.GUEST_ORDER_SECRET);
}

export function guestOrderCookieName(orderNumber: string) {
  return `guest_order_${orderNumber}`;
}

export function guestOrderToken(sessionId: string) {
  return createHmac("sha256", process.env.GUEST_ORDER_SECRET ?? "")
    .update(sessionId)
    .digest("hex");
}

export function hasGuestOrderAccess(sessionId: string, token?: string) {
  if (!hasGuestOrderSecret() || !token) return false;
  const expected = Buffer.from(guestOrderToken(sessionId));
  const given = Buffer.from(token);
  // timingSafeEqual takes as long whether the first or the last character
  // differs, so the response time gives no hint of the right value. It throws
  // on different lengths, so those are checked first.
  return given.length === expected.length && timingSafeEqual(given, expected);
}
