// Shared by server and client: turns öre into a Swedish price.
// 4900 → "49 kr", and with öre left over, 4950 → "49,50 kr".
export function formatPrice(amountOre: number) {
  const kronor = amountOre / 100;
  const hasOre = amountOre % 100 !== 0;
  return `${kronor.toLocaleString("sv-SE", { minimumFractionDigits: hasOre ? 2 : 0 })} kr`;
}
