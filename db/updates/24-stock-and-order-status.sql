-- Apply once after approval on a database already initialized by db/setup.sql.
-- Adds stock to products and a payment status and Stripe session to orders.
-- Prices, order lines, accounts and RLS are unchanged.
begin;

-- New products start with no bags in stock.
alter table public.products
  add column stock integer not null default 0
  constraint products_stock_check check (stock >= 0);

update public.products p
set stock = content.stock
from (values
  ('jordgubbsstok', 25),
  ('limelarm', 25),
  ('dilldans', 25),
  ('tryffeltrubbel', 25),
  ('kakaokrisp', 3)
) as content(slug, stock)
where p.slug = content.slug;

-- Orders placed before Stage 2 count as paid. New orders start as pending.
alter table public.orders
  add column status text not null default 'paid'
  constraint orders_status_check check (status in ('pending', 'paid', 'cancelled'));

alter table public.orders
  alter column status set default 'pending';

-- Null for orders from before Stage 2 and when Stripe could not be reached.
alter table public.orders
  add column stripe_session_id text unique;

commit;
