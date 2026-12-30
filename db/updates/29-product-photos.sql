-- Apply once after approval on a database already initialized by db/setup.sql
-- and updated by 29-new-flavours.sql. Renames Kolakalabalik to Kolabalik and
-- points nine flavours to their own photos. Safe to run again. IDs, prices,
-- stock, orders and accounts are unchanged, and RLS stays enabled.
begin;

update public.products
set slug = 'kolabalik', name = 'Kolabalik'
where slug = 'kolakalabalik';

update public.products p
set image_path = photo.image_path
from (values
  ('lonnsmall', '/products/version-2/lonnsmall_v2.png'),
  ('kolabalik', '/products/version-2/kolabalik.png'),
  ('kimchikaos', '/products/version-2/kimchikaos.png'),
  ('rabarberbrak', '/products/version-2/rabarberbrak.png'),
  ('surkalskalas', '/products/version-2/surkalskalas.png'),
  ('svampsvammel', '/products/version-2/svampsvammel.png'),
  ('lakritschock', '/products/version-2/lakritschock.png'),
  ('kaffekrasch', '/products/version-2/kaffekrasch.png'),
  ('sillrora', '/products/version-2/sillrora.png')
) as photo(slug, image_path)
where p.slug = photo.slug;

commit;
