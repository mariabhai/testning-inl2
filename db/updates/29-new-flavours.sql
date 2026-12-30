-- Apply once after approval on a database already initialized by db/setup.sql.
-- Adds the eleven Stage 2 flavours, each at 4900 öre with 25 bags, and skips
-- any slug that already exists, so it is safe to run again. The five current
-- products, their IDs, prices and stock, and all orders and accounts are
-- unchanged, and RLS stays enabled with no policies.
begin;

insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, stock)
select categories.id, flavour.slug, flavour.name, flavour.description, flavour.ingredients, flavour.taste_profile, flavour.rating_stars, flavour.review_count, flavour.image_path, flavour.price_ore, flavour.stock
from (values
  ('sott-salt', 'lonnsmall', 'Lönnsmäll',
   'Lönnsirapen kom in med dunder och brak. Flingsaltet höll sig lugnt i bakgrunden.',
   'Potatis, rapsolja, lönnsirapspulver, farinsocker, flingsalt.',
   'Karamelliserad lönnsötma först, sedan en ren saltighet som håller emot.',
   4, 68, '/products/version-2/lonnsmall.png', 4900, 25),
  ('sott-salt', 'kolakalabalik', 'Kolakalabalik',
   'Smörkolan smet in bakvägen. Flingsaltet ställde till med kalas.',
   'Potatis, rapsolja, kolapulver, smörpulver, flingsalt.',
   'Smörig kola och rostad sötma, avrundat med krispigt flingsalt.',
   5, 91, '/products/placeholder.svg', 4900, 25),
  ('hett', 'mangohetta', 'Mangohetta',
   'Mangon trodde att den skulle på semester. Habaneron hade bokat bastu.',
   'Potatis, rapsolja, mangopulver, habanero, limepulver, havssalt.',
   'Fruktig mango först, sedan en habanerohetta som växer för varje chips.',
   4, 73, '/products/version-2/mangohetta.png', 4900, 25),
  ('hett', 'kimchikaos', 'Kimchikaos',
   'Kimchin jäste i tre veckor. Gochugarun väntade inte en sekund.',
   'Potatis, rapsolja, kimchipulver, gochugaru, vitlökspulver, havssalt.',
   'Syrlig jäst kål först, sedan en rund chilihetta och vitlök.',
   3, 38, '/products/placeholder.svg', 4900, 25),
  ('syrligt', 'rabarberbrak', 'Rabarberbråk',
   'Rabarbern skulle bara smaka lite. Nu bråkar den med havssaltet om vem som vann.',
   'Potatis, rapsolja, rabarberpulver, citronsyra, havssalt.',
   'Kärv rabarbersyra som drar ihop munnen, följd av rent salt.',
   4, 29, '/products/placeholder.svg', 4900, 25),
  ('syrligt', 'surkalskalas', 'Surkålskalas',
   'Surkålen bjöd in till fest. Kumminen kom först och gick sist.',
   'Potatis, rapsolja, surkålspulver, ättikspulver, kummin, havssalt.',
   'Mjölksyrad kål, skarp ättika och varm kummin i avslutet.',
   2, 17, '/products/placeholder.svg', 4900, 25),
  ('umami', 'misomagi', 'Misomagi',
   'Misopastan trollade fram djupet. Sesamen var assistent och tog alla applåder.',
   'Potatis, rapsolja, misopulver, rostad sesam, sojapulver, havssalt.',
   'Salt och fyllig umami med rostad sesam och en mild jäst sötma.',
   5, 42, '/products/version-2/misomagi.png', 4900, 25),
  ('umami', 'svampsvammel', 'Svampsvammel',
   'Karljohanssvampen pratade om skogen hela kvällen. Timjanen nickade artigt.',
   'Potatis, rapsolja, karljohanssvamp, lökpulver, timjan, havssalt.',
   'Jordig svamp och rostad lök, med örtig timjan som lyfter.',
   4, 52, '/products/placeholder.svg', 4900, 25),
  ('vilda-kort', 'lakritschock', 'Lakritschock',
   'Hallonet trodde att det var lördagsgodis. Saltlakritsen hade andra planer.',
   'Potatis, rapsolja, hallonpulver, lakritsextrakt, salmiak, havssalt.',
   'Syrligt hallon först, sedan tar saltlakritsen över och stannar länge.',
   3, 47, '/products/placeholder.svg', 4900, 25),
  ('vilda-kort', 'kaffekrasch', 'Kaffekrasch',
   'Espresson kraschade in på frukosten. Kardemumman försökte rädda situationen.',
   'Potatis, rapsolja, espressopulver, kardemumma, rårörsocker, havssalt.',
   'Rostad kaffebeska, kryddig kardemumma och en lätt sötma.',
   2, 24, '/products/placeholder.svg', 4900, 25),
  ('vilda-kort', 'sillrora', 'Sillröra',
   'Vår julsmak. Sillen smet ut ur burken och tog med sig gräddfilen och gräslöken.',
   'Potatis, rapsolja, sillpulver, gräddfilspulver, gräslök, havssalt.',
   'Söt inlagd sill, syrlig gräddfil och frisk gräslök, som på julbordet.',
   3, 12, '/products/placeholder.svg', 4900, 25)
) as flavour(category_slug, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, stock)
join public.categories on categories.slug = flavour.category_slug
on conflict (slug) do nothing;

commit;
