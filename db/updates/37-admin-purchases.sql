-- Apply once after approval, after the admin panel and stock updates.
begin;

alter table public.products add column cost_ore integer check (cost_ore >= 0);

update public.products
set cost_ore = round(price_ore * 0.004) * 100;

alter table public.products alter column cost_ore set not null;

create table public.suppliers (
  id bigint generated always as identity primary key,
  name text not null unique
);

create table public.purchases (
  id bigint generated always as identity primary key,
  supplier_id bigint not null references public.suppliers (id) on delete restrict,
  product_id bigint not null references public.products (id) on delete restrict,
  quantity integer not null check (quantity between 1 and 1000),
  unit_cost_ore integer not null check (unit_cost_ore >= 0),
  created_at timestamptz not null default now()
);

create index purchases_supplier_id_idx on public.purchases (supplier_id);
create index purchases_product_id_idx on public.purchases (product_id);
create index purchases_created_at_id_idx on public.purchases (created_at desc, id desc);

alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;

insert into public.suppliers (name) values
  ('Krispkompaniet'),
  ('Knöl och Krydda'),
  ('Smakboden');

commit;
