import Link from "next/link";
import type { Ref } from "react";
import type { OrderConfirmation } from "@/lib/order-types";
import DemoNotice from "./DemoNotice";
import OrderSummary from "./OrderSummary";

export default function PaidConfirmation({
  confirmation,
  confirmationHeading,
}: {
  confirmation: OrderConfirmation;
  confirmationHeading?: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="checkout-layout">
      <section className="checkout-content checkout-confirmation">
        <Link href="/produkter" className="checkout-back">
          ← Alla smaker
        </Link>
        <p className="checkout-eyebrow">Beställningen är mottagen</p>
        <h1 ref={confirmationHeading} tabIndex={-1}>
          Tack för ditt knas!
        </h1>
        <h2>Order {confirmation.orderNumber}</h2>
        <h2>Kontaktuppgifter</h2>
        <p>
          {confirmation.contact.name}
          <br />
          {confirmation.contact.email}
          <br />
          {confirmation.contact.phone}
        </p>
        <h2>Leveransadress</h2>
        <p>
          {confirmation.contact.name}
          <br />
          {confirmation.contact.streetAddress}
          <br />
          {confirmation.contact.postalCode} {confirmation.contact.city}
        </p>
        <DemoNotice />
        <Link href="/produkter" className="checkout-button checkout-continue">
          Fortsätt upptäcka <span aria-hidden="true">→</span>
        </Link>
      </section>
      <OrderSummary
        items={confirmation.items}
        shippingOre={confirmation.shippingOre}
        totalOre={confirmation.totalOre}
        completed
      />
    </div>
  );
}
