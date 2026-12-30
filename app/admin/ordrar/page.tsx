import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import PageControls from "@/app/PageControls";
import "@/app/storefront-state.css";
import { getCurrentAdmin } from "@/lib/current-admin";
import { sql } from "@/lib/db";
import { formatPrice } from "@/lib/format-price";
import { getCurrentUser } from "@/lib/supabase/server";
import { AdminAccessDenied, AdminPage } from "../AdminPage";
import "./orders.css";

const statusLabels = {
  paid: "Betald",
  pending: "Väntar på betalning",
  cancelled: "Avbruten",
};

const orderDate = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "long",
  timeZone: "Europe/Stockholm",
});
const ordersPerPage = 20;
const pageSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .default("1")
  .transform(Number)
  .pipe(z.int());

type IncomingOrder = {
  orderNumber: string;
  createdAt: Date;
  contactName: string;
  contactEmail: string;
  isAccountOrder: boolean;
  status: keyof typeof statusLabels;
  totalOre: number;
};

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<"/admin/ordrar">) {
  if (!(await getCurrentAdmin())) {
    if (!(await getCurrentUser())) redirect("/konto");
    return <AdminAccessDenied />;
  }

  const requestedPage = pageSchema.safeParse((await searchParams).page);
  if (!requestedPage.success) return <InvalidOrdersPage />;
  const page = requestedPage.data;

  const [{ orderCount }] = await sql<{ orderCount: number }[]>`
    select count(*)::double precision as "orderCount" from public.orders
  `;
  const pageCount = Math.max(1, Math.ceil(orderCount / ordersPerPage));
  if (page > pageCount) return <InvalidOrdersPage />;

  const orders = await sql<IncomingOrder[]>`
    select orders.id::text as "orderNumber",
           orders.created_at as "createdAt",
           orders.contact_name as "contactName",
           orders.contact_email as "contactEmail",
           (orders.user_id is not null) as "isAccountOrder",
           orders.status,
           (coalesce((
              select sum(items.unit_price_ore::bigint * items.quantity)
              from public.order_items as items
              where items.order_id = orders.id
            ), 0)
             + orders.shipping_ore)::double precision as "totalOre"
    from public.orders
    order by orders.created_at desc, orders.id desc
    limit ${ordersPerPage} offset ${(page - 1) * ordersPerPage}
  `;

  return (
    <AdminPage currentPage="/admin/ordrar">
      {orders.length === 0 ? (
        <p className="admin-orders">Det finns inga beställningar än.</p>
      ) : (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users need to scroll the table on narrow screens.
        <section className="admin-orders" aria-label="Ordrar" tabIndex={0}>
          <table aria-label="Inkomna ordrar">
            <thead>
              <tr>
                <th scope="col">Ordernummer</th>
                <th scope="col">Datum</th>
                <th scope="col">Kontaktnamn</th>
                <th scope="col">E-post</th>
                <th scope="col">Kundtyp</th>
                <th scope="col">Status</th>
                <th scope="col">Totalt</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.orderNumber}>
                  <th scope="row">{order.orderNumber}</th>
                  <td>
                    <time dateTime={order.createdAt.toISOString()}>
                      {orderDate.format(order.createdAt)}
                    </time>
                  </td>
                  <td>{order.contactName}</td>
                  <td>{order.contactEmail}</td>
                  <td>{order.isAccountOrder ? "Konto" : "Gäst"}</td>
                  <td>{statusLabels[order.status]}</td>
                  <td>{formatPrice(order.totalOre)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {orders.length > 0 && (
        <div className="admin-orders-pagination">
          <PageControls
            page={page}
            pageCount={pageCount}
            pageHref={(target) => `/admin/ordrar?page=${target}`}
          />
        </div>
      )}
    </AdminPage>
  );
}

function InvalidOrdersPage() {
  return (
    <AdminPage currentPage="/admin/ordrar">
      <div className="admin-orders-invalid-page">
        <p>Den sidan finns inte.</p>
        <Link href="/admin/ordrar" className="storefront-state__action">
          Till första sidan
        </Link>
      </div>
    </AdminPage>
  );
}
