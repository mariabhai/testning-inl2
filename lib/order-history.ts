import "server-only";
import { sql } from "@/lib/db";

export type AccountOrder = {
  orderNumber: string;
  createdAt: Date;
  status: "pending" | "paid" | "cancelled";
  items: { id: string; productName: string; quantity: number }[];
  totalOre: number;
};

export const ordersPerPage = 5;

// Only pass the user ID verified for the current request.
export function getOrderHistory(userId: string, page: number) {
  // Read the count and the orders from the same snapshot.
  return sql.begin("isolation level repeatable read read only", async (tx) => {
    const [{ totalCount }] = await tx<{ totalCount: number }[]>`
      select count(*)::int as "totalCount"
      from public.orders
      where user_id = ${userId}
    `;
    if (page > Math.ceil(totalCount / ordersPerPage)) {
      return { orders: [], totalCount };
    }

    const orders = await tx<AccountOrder[]>`
      with page_orders as (
        select id, created_at, status, shipping_ore
        from public.orders
        where user_id = ${userId}
        order by created_at desc, id desc
        limit ${ordersPerPage}
        offset ${(page - 1) * ordersPerPage}
      )
      select orders.id::text as "orderNumber",
             orders.created_at as "createdAt",
             orders.status,
             coalesce(json_agg(
               json_build_object('id', items.id::text, 'productName', items.product_name, 'quantity', items.quantity)
               order by items.id
             ) filter (where items.id is not null), '[]'::json) as items,
             (coalesce(sum(items.unit_price_ore::bigint * items.quantity), 0) + orders.shipping_ore)::double precision as "totalOre"
      from page_orders as orders
      left join public.order_items as items on items.order_id = orders.id
      group by orders.id, orders.created_at, orders.status, orders.shipping_ore
      order by orders.created_at desc, orders.id desc
    `;
    return { orders, totalCount };
  });
}
