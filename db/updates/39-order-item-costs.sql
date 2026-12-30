-- Apply once after approval, after admin database update 2 and before deploying ticket 39.
begin;

set local lock_timeout = '5s';

alter table public.order_items
  add column unit_cost_ore integer check (unit_cost_ore >= 0);

do $$
begin
  if exists (select 1 from public.order_items where product_id is null) then
    raise exception 'Cannot backfill order item costs: at least one order item has no product';
  end if;
end;
$$;

update public.order_items as item
set unit_cost_ore = product.cost_ore
from public.products as product
where item.product_id = product.id;

alter table public.order_items alter column unit_cost_ore set not null;

-- Older checkout versions omit the cost. Capture it until their rollback window closes.
create function public.capture_order_item_cost() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  select cost_ore into new.unit_cost_ore
  from public.products where id = new.product_id;
  return new;
end;
$$;

revoke execute on function public.capture_order_item_cost() from public, anon, authenticated;

create trigger capture_order_item_cost
  before insert on public.order_items
  for each row when (new.unit_cost_ore is null)
  execute function public.capture_order_item_cost();

commit;
