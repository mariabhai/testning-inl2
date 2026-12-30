import Link from "next/link";
import PageControls from "@/app/PageControls";
import { formatPrice } from "@/lib/format-price";
import type { AccountOrder } from "@/lib/order-history";
import { ResendConfirmationButton } from "./ResendConfirmationButton";

const orderDate = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "long",
  timeZone: "Europe/Stockholm",
});

const paymentStatusLabels: Record<AccountOrder["status"], string> = {
  pending: "Väntar på betalning",
  paid: "Betald",
  cancelled: "Avbruten",
};

export function OrderHistory({
  orders,
  page,
  pageCount,
}: {
  orders: AccountOrder[];
  page: number | null;
  pageCount: number;
}) {
  return (
    <section
      className="konto-order-history"
      aria-labelledby="order-history-heading"
    >
      <header className="konto-order-history-header">
        <h2 id="order-history-heading">Orderhistorik</h2>
        <Link href="/produkter" className="konto-shop-more">
          Shoppa mer <span aria-hidden="true">→</span>
        </Link>
      </header>
      <div className="konto-order-history-content">
        {page === null || page > Math.max(pageCount, 1) ? (
          <div className="konto-order-card">
            <p>Den sidan finns inte.</p>
            <Link href="/konto" className="konto-shop-more">
              Till första sidan
            </Link>
          </div>
        ) : orders.length === 0 ? (
          <p className="konto-order-card">Du har inga beställningar än</p>
        ) : (
          <ol className="konto-order-list">
            {orders.map((order) => (
              <li className="konto-order-card" key={order.orderNumber}>
                <dl className="konto-order-details">
                  <div className="konto-order-number">
                    <dt>Order</dt>
                    <dd>{order.orderNumber}</dd>
                  </div>
                  <div>
                    <dt>Beställd</dt>
                    <dd>
                      <time dateTime={order.createdAt.toISOString()}>
                        {orderDate.format(order.createdAt)}
                      </time>
                    </dd>
                  </div>
                  <div className="konto-order-total">
                    <dt>Ursprunglig total</dt>
                    <dd>{formatPrice(order.totalOre)}</dd>
                  </div>
                  <div>
                    <dt>Betalstatus</dt>
                    <dd>{paymentStatusLabels[order.status]}</dd>
                  </div>
                </dl>
                <ul className="konto-order-items">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {`${item.productName} · ${item.quantity} st`}
                    </li>
                  ))}
                </ul>
                {order.status === "paid" && (
                  <ResendConfirmationButton orderNumber={order.orderNumber} />
                )}
              </li>
            ))}
          </ol>
        )}
        {page !== null && page <= pageCount && (
          <PageControls
            page={page}
            pageCount={pageCount}
            pageHref={(target) =>
              target === 1 ? "/konto" : `/konto?page=${target}`
            }
          />
        )}
      </div>
    </section>
  );
}
