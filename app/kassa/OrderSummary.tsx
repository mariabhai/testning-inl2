import Image from "next/image";
import { formatPrice } from "@/lib/format-price";

type SummaryLine = {
  productName: string;
  unitPriceOre: number;
  quantity: number;
  imagePath?: string;
  availableQuantity?: number;
};

export default function OrderSummary({
  items,
  shippingOre,
  totalOre,
  paymentStarted = false,
  completed = false,
}: {
  items: SummaryLine[];
  shippingOre: number;
  totalOre: number;
  paymentStarted?: boolean;
  completed?: boolean;
}) {
  return (
    <section className="checkout-summary" aria-labelledby="summary-title">
      <h2 id="summary-title">Ditt kap</h2>
      <ul className="checkout-lines">
        {items.map((item) => (
          <li key={item.productName}>
            {item.imagePath && (
              <Image src={item.imagePath} alt="" width={88} height={123} />
            )}
            <div>
              <h3>{item.productName}</h3>
              <p>
                {item.quantity} × {formatPrice(item.unitPriceOre)}
              </p>
              {item.availableQuantity !== undefined &&
                item.quantity > item.availableQuantity && (
                  <p className="checkout-stock-warning">
                    {item.availableQuantity === 0
                      ? "Slutknaprad – snart tillbaka!"
                      : item.availableQuantity === 1
                        ? "Endast en påse kvar i lager."
                        : `Endast ${item.availableQuantity} påsar kvar i lager.`}
                  </p>
                )}
            </div>
          </li>
        ))}
      </ul>
      <dl className="checkout-totals">
        <div>
          <dt>Delsumma</dt>
          <dd>{formatPrice(totalOre - shippingOre)}</dd>
        </div>
        <div>
          <dt>Frakt</dt>
          <dd>{formatPrice(shippingOre)}</dd>
        </div>
        <div className="checkout-total">
          <dt>Totalt</dt>
          <dd>{formatPrice(totalOre)}</dd>
        </div>
      </dl>
      <p>Frakt 49 kr under 350 kr. Fri frakt från 350 kr.</p>
      <p className="checkout-summary-note">Din demobeställning</p>
      <p>
        {paymentStarted
          ? "Vi håller dina påsar i 30 minuter."
          : completed
            ? "Din beställning är sparad."
            : "Din beställning sparas när du går till betalning."}
      </p>
    </section>
  );
}
