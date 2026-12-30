// The shipping rule from O1, shared by the cart and checkout.
// Shared by server and client: no data access.
export const freeShippingFromOre = 35000;
export const shippingFeeOre = 4900;

// 49 kr below 350 kr, free from 350 kr.
export function calculateShipping(subtotalOre: number) {
  return subtotalOre >= freeShippingFromOre ? 0 : shippingFeeOre;
}
