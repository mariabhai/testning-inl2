import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/current-admin";
import { sql } from "@/lib/db";
import { formatPrice } from "@/lib/format-price";
import { getCurrentUser } from "@/lib/supabase/server";
import { AdminAccessDenied, AdminPage } from "../AdminPage";
import { PurchaseForm } from "./PurchaseForm";
import "./stock.css";

type StockRow = {
  id: string;
  name: string;
  costOre: number;
  stock: number;
  reserved: number;
};

type Purchase = {
  id: string;
  createdAt: Date;
  supplier: string;
  product: string;
  quantity: number;
  unitCostOre: number;
};

const purchaseDate = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "long",
  timeZone: "Europe/Stockholm",
});

export default async function AdminStockPage() {
  if (!(await getCurrentAdmin())) {
    if (!(await getCurrentUser())) redirect("/konto");
    return <AdminAccessDenied />;
  }

  const [products, suppliers, purchases] = await Promise.all([
    sql<StockRow[]>`
      select products.id::text, products.name, products.cost_ore as "costOre", products.stock,
             coalesce(reservations.quantity, 0)::double precision as reserved
      from public.products
      left join (
        select items.product_id, sum(items.quantity) as quantity
        from public.order_items as items
        join public.orders on orders.id = items.order_id
        where orders.status = 'pending'
        group by items.product_id
      ) as reservations on reservations.product_id = products.id
      order by products.name, products.id
    `,
    sql<{ id: string; name: string }[]>`
      select id::text, name from public.suppliers order by name
    `,
    sql<Purchase[]>`
      select purchases.id::text, purchases.created_at as "createdAt",
             suppliers.name as supplier, products.name as product,
             purchases.quantity, purchases.unit_cost_ore as "unitCostOre"
      from public.purchases
      join public.suppliers on suppliers.id = purchases.supplier_id
      join public.products on products.id = purchases.product_id
      order by purchases.created_at desc, purchases.id desc
      limit 10
    `,
  ]);

  return (
    <AdminPage currentPage="/admin/lager">
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll the table on narrow screens. */}
      <section className="stock-table" aria-label="Lagersaldo" tabIndex={0}>
        <table aria-label="Lagersaldo per smak">
          <thead>
            <tr>
              <th scope="col">Smak</th>
              <th scope="col">Inköpspris</th>
              <th scope="col">I lager</th>
              <th scope="col">Reserverade</th>
              <th scope="col">Tillgängliga</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const available = Math.max(0, product.stock - product.reserved);
              return (
                <tr key={product.id}>
                  <th scope="row">{product.name}</th>
                  <td>{formatPrice(product.costOre)}</td>
                  <td>{product.stock}</td>
                  <td>{product.reserved}</td>
                  <td>{available}</td>
                  <td>{available === 0 && <strong>Slut</strong>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="admin-stock-section" aria-labelledby="new-purchase">
        <h2 id="new-purchase">Nytt inköp</h2>
        <PurchaseForm
          suppliers={suppliers}
          products={products.map(({ id, name }) => ({ id, name }))}
        />
      </section>

      <section
        className="admin-stock-section"
        aria-labelledby="latest-purchases"
      >
        <h2 id="latest-purchases">Senaste inköp</h2>
        {purchases.length === 0 ? (
          <p>Det finns inga inköp än.</p>
        ) : (
          // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll the table on narrow screens.
          <section className="stock-table" aria-label="Inköp" tabIndex={0}>
            <table aria-labelledby="latest-purchases">
              <thead>
                <tr>
                  <th scope="col">Datum</th>
                  <th scope="col">Leverantör</th>
                  <th scope="col">Smak</th>
                  <th scope="col">Antal påsar</th>
                  <th scope="col">Kostnad</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((purchase) => (
                  <tr key={purchase.id}>
                    <td>
                      <time dateTime={purchase.createdAt.toISOString()}>
                        {purchaseDate.format(purchase.createdAt)}
                      </time>
                    </td>
                    <td>{purchase.supplier}</td>
                    <th scope="row">{purchase.product}</th>
                    <td>{purchase.quantity}</td>
                    <td>
                      {formatPrice(purchase.unitCostOre * purchase.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </section>
    </AdminPage>
  );
}
