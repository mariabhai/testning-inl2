import "server-only";

import { sql } from "@/lib/db";

export const allTimeOverviewPeriod = {
  id: "all",
  label: "Alla tider",
  bucket: "year",
} as const;

export const overviewPeriods = [
  { id: "month", label: "Den här månaden", bucket: "day" },
  { id: "previous-month", label: "Förra månaden", bucket: "day" },
  { id: "year", label: "I år", bucket: "month" },
  allTimeOverviewPeriod,
] as const;

export type OverviewPeriod = (typeof overviewPeriods)[number];

export type TrendPoint = {
  date: string;
  revenueOre: string;
  grossProfitOre: string;
};

export type RankedFlavour = {
  key: string;
  name: string;
  bags: string;
  grossProfitOre: string;
};

type Overview = {
  revenueOre: string;
  paidCount: string;
  grossProfitOre: string;
  margin: string | null;
  averageOre: string | null;
  trend: TrendPoint[];
  bestSellers: RankedFlavour[];
  mostProfitable: RankedFlavour[];
};

const lowStockLimit = 5;

export function formatOverviewAmount(amountOre: string | bigint) {
  const ore = BigInt(amountOre);
  const orePerKrona = BigInt(100);
  const isNegative = ore < 0;
  const absoluteOre = isNegative ? -ore : ore;
  const kronor = (absoluteOre / orePerKrona).toLocaleString("sv-SE");
  const remainder = absoluteOre % orePerKrona;
  const decimals = remainder ? `,${remainder.toString().padStart(2, "0")}` : "";
  return `${isNegative ? "−" : ""}${kronor}${decimals} kr`;
}

export async function getOverviewData(period: OverviewPeriod) {
  const [[overview], lowStock] = await Promise.all([
    sql<Overview[]>`
      with local_today as (
        select (now() at time zone 'Europe/Stockholm')::date as today
      ), date_range as (
        select case ${period.id}::text
                 when 'month' then date_trunc('month', today::timestamp)::date
                 when 'previous-month' then (date_trunc('month', today::timestamp) - interval '1 month')::date
                 when 'year' then date_trunc('year', today::timestamp)::date
               end as first_day,
               case when ${period.id} = 'previous-month'
                 then date_trunc('month', today::timestamp)::date - 1
                 else today
               end as last_day
        from local_today
      ), paid_orders as (
        select orders.id, orders.shipping_ore,
               date_trunc(${period.bucket}, orders.created_at at time zone 'Europe/Stockholm')::date as bucket
        from public.orders cross join date_range
        where orders.status = 'paid'
          and (first_day is null or (
            orders.created_at >= first_day::timestamp at time zone 'Europe/Stockholm'
            and orders.created_at < (last_day + 1)::timestamp at time zone 'Europe/Stockholm'
          ))
      ), paid_items as (
        select items.order_id, items.product_id, items.product_name, items.quantity,
               items.unit_price_ore::bigint * items.quantity as sales_ore,
               (items.unit_price_ore::bigint - items.unit_cost_ore) * items.quantity as profit_ore
        from public.order_items as items
        join paid_orders on paid_orders.id = items.order_id
      ), order_totals as (
        select paid_orders.bucket, paid_orders.shipping_ore,
               coalesce(sum(paid_items.sales_ore), 0) as sales_ore,
               coalesce(sum(paid_items.profit_ore), 0) as profit_ore
        from paid_orders
        left join paid_items on paid_items.order_id = paid_orders.id
        group by paid_orders.id, paid_orders.bucket, paid_orders.shipping_ore
      ), totals as (
        select count(*) as paid_count, coalesce(sum(sales_ore), 0) as sales_ore,
               coalesce(sum(sales_ore + shipping_ore), 0) as revenue_ore,
               coalesce(sum(profit_ore), 0) as profit_ore
        from order_totals
      ), trend as (
        select bucket, sum(sales_ore + shipping_ore) as revenue_ore,
               sum(profit_ore) as profit_ore
        from order_totals group by bucket
      ), chart_buckets as (
        select generate_series(
          coalesce(first_day::timestamp, (select min(bucket)::timestamp from trend),
                   date_trunc(${period.bucket}, last_day::timestamp)),
          greatest(last_day, (select max(bucket) from trend))::timestamp,
          ${`1 ${period.bucket}`}::interval
        )::date as bucket
        from date_range
      ), flavours as (
        select coalesce('product-' || products.id::text, 'saved-' || paid_items.product_name) as key,
               coalesce(products.name, paid_items.product_name) as name,
               sum(paid_items.quantity) as bags, sum(paid_items.profit_ore) as profit_ore
        from paid_items
        left join public.products on products.id = paid_items.product_id
        group by 1, 2
      )
      select revenue_ore::text as "revenueOre", paid_count::text as "paidCount",
             profit_ore::text as "grossProfitOre",
             round(100 * profit_ore / nullif(sales_ore, 0), 1)::text as margin,
             round(revenue_ore / nullif(paid_count, 0))::text as "averageOre",
             (
               select json_agg(json_build_object(
                 'date', chart_buckets.bucket::text,
                 'revenueOre', coalesce(trend.revenue_ore, 0)::text,
                 'grossProfitOre', coalesce(trend.profit_ore, 0)::text
               ) order by chart_buckets.bucket)
               from chart_buckets left join trend using (bucket)
             ) as trend,
             coalesce((
               select json_agg(json_build_object(
                 'key', key, 'name', name, 'bags', bags::text, 'grossProfitOre', profit_ore::text
               ) order by bags desc, name, key)
               from (select * from flavours order by bags desc, name, key limit 3) as ranked
             ), '[]'::json) as "bestSellers",
             coalesce((
               select json_agg(json_build_object(
                 'key', key, 'name', name, 'bags', bags::text, 'grossProfitOre', profit_ore::text
               ) order by profit_ore desc, name, key)
               from (select * from flavours order by profit_ore desc, name, key limit 3) as ranked
             ), '[]'::json) as "mostProfitable"
      from totals
    `,
    sql<{ id: string; name: string; available: number }[]>`
      with availability as (
        select products.id::text, products.name,
               greatest(products.stock - coalesce(reservations.quantity, 0), 0) as available
        from public.products
        left join (
          select items.product_id, sum(items.quantity) as quantity
          from public.order_items as items
          join public.orders on orders.id = items.order_id
          where orders.status = 'pending'
          group by items.product_id
        ) as reservations on reservations.product_id = products.id
      )
      select id, name, available::int from availability
      where available <= ${lowStockLimit}
      order by available, name, id limit 5
    `,
  ]);

  return { overview, lowStock, lowStockLimit };
}
