begin;

create table public.categories (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null unique,
  description text not null
);

create table public.products (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.categories (id) on delete restrict,
  slug text not null unique,
  name text not null,
  description text not null,
  ingredients text not null,
  taste_profile text not null,
  rating_stars smallint not null check (rating_stars between 1 and 5),
  review_count integer not null check (review_count > 0),
  image_path text not null,
  price_ore integer not null check (price_ore >= 0),
  stock integer not null default 0 check (stock >= 0),
  cost_ore integer not null check (cost_ore >= 0)
);

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  phone text not null,
  street_address text not null,
  postal_code text not null,
  city text not null
);

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  contact_name text not null,
  contact_email text not null,
  contact_phone text not null,
  street_address text not null,
  postal_code text not null,
  city text not null,
  shipping_ore integer not null check (shipping_ore >= 0),
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  stripe_session_id text unique,
  confirmation_email_sent_at timestamptz
);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  product_name text not null,
  unit_price_ore integer not null check (unit_price_ore >= 0),
  unit_cost_ore integer not null check (unit_cost_ore >= 0),
  quantity integer not null check (quantity > 0),
  unique (order_id, product_id)
);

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

create index products_category_id_idx on public.products (category_id);
create index orders_user_id_created_at_idx on public.orders (user_id, created_at desc);
create index order_items_product_id_idx on public.order_items (product_id);
create index purchases_supplier_id_idx on public.purchases (supplier_id);
create index purchases_product_id_idx on public.purchases (product_id);
create index purchases_created_at_id_idx on public.purchases (created_at desc, id desc);

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.suppliers enable row level security;
alter table public.purchases enable row level security;

insert into public.suppliers (name) values
  ('Krispkompaniet'),
  ('Knöl och Krydda'),
  ('Smakboden');

insert into public.categories (slug, name, description) values
  ('sott-salt', 'Sött & Salt', 'Söta smaker med en nypa salt.'),
  ('hett', 'Hett', 'Chili och andra smaker med sting.'),
  ('syrligt', 'Syrligt', 'Friska smaker med bett.'),
  ('umami', 'Umami', 'Djupa och fylliga smaker.'),
  ('vilda-kort', 'Vilda Kort', 'Oväntade kombinationer för nyfikna munnar.');

insert into public.products (category_id, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, stock, cost_ore)
select categories.id, sample.slug, sample.name, sample.description, sample.ingredients, sample.taste_profile, sample.rating_stars, sample.review_count, sample.image_path, sample.price_ore, sample.stock, round(sample.price_ore * 0.004) * 100
from (values
  ('sott-salt', 'jordgubbsstok', 'Jordgubbsstök',
   'Jordgubben tog med sig rosépeppar på picknick. Havssaltet dök upp oinbjudet.',
   'Potatis, rapsolja, jordgubbspulver, havssalt, rosépeppar.',
   'Bärsött först, en nypa salt och ett blommigt pepprigt avslut.',
   5, 127, '/products/version-2/jordgubbsstok.png', 4900, 25),
  ('hett', 'limelarm', 'Limelarm',
   'Lime rycker upp dig ur soffan. Rökt chili ser till att du håller dig vaken.',
   'Potatis, rapsolja, limepulver, rökt chili, havssalt.',
   'Frisk limesyra först. Sedan kommer röken och hettan hänger kvar.',
   4, 84, '/products/version-2/limelarm.png', 4900, 25),
  ('syrligt', 'dilldans', 'Dilldans',
   'Dillgurkan bjuder upp till dans. Senapen trampar dig lite på tårna.',
   'Potatis, rapsolja, gurkpulver, ättikspulver, dill, senapspulver, salt.',
   'Syrligt som lagen i gurkburken, med frisk dill och ett skarpt senapsbett.',
   3, 56, '/products/version-2/dilldans.png', 4900, 25),
  ('umami', 'tryffeltrubbel', 'Tryffeltrubbel',
   'Tryffeln dök upp i finkläder. Den svarta vitlöken åt upp alla snittar.',
   'Potatis, rapsolja, torkad svart vitlök, havssalt, torkad svart tryffel.',
   'Jordig tryffel, djup umami och en rund sötma från svart vitlök.',
   2, 31, '/products/version-2/tryffeltrubbel.png', 5500, 25),
  ('vilda-kort', 'kakaokrisp', 'Kakaokrisp',
   'Kakaon trodde att det var efterrätt. Potatisen hade andra planer.',
   'Potatis, rapsolja, kakaopulver, havssalt.',
   'Rostad kakao med tydlig beska, salt krisp och ett torrt avslut.',
   1, 19, '/products/version-2/kakaokrisp.png', 4900, 3),
  ('sott-salt', 'lonnsmall', 'Lönnsmäll',
   'Lönnsirapen kom in med dunder och brak. Flingsaltet höll sig lugnt i bakgrunden.',
   'Potatis, rapsolja, lönnsirapspulver, farinsocker, flingsalt.',
   'Karamelliserad lönnsötma först, sedan en ren saltighet som håller emot.',
   4, 68, '/products/version-2/lonnsmall_v2.png', 4900, 25),
  ('sott-salt', 'kolabalik', 'Kolabalik',
   'Smörkolan smet in bakvägen. Flingsaltet ställde till med kalas.',
   'Potatis, rapsolja, kolapulver, smörpulver, flingsalt.',
   'Smörig kola och rostad sötma, avrundat med krispigt flingsalt.',
   5, 91, '/products/version-2/kolabalik.png', 4900, 25),
  ('hett', 'mangohetta', 'Mangohetta',
   'Mangon trodde att den skulle på semester. Habaneron hade bokat bastu.',
   'Potatis, rapsolja, mangopulver, habanero, limepulver, havssalt.',
   'Fruktig mango först, sedan en habanerohetta som växer för varje chips.',
   4, 73, '/products/version-2/mangohetta.png', 4900, 25),
  ('hett', 'kimchikaos', 'Kimchikaos',
   'Kimchin jäste i tre veckor. Gochugarun väntade inte en sekund.',
   'Potatis, rapsolja, kimchipulver, gochugaru, vitlökspulver, havssalt.',
   'Syrlig jäst kål först, sedan en rund chilihetta och vitlök.',
   3, 38, '/products/version-2/kimchikaos.png', 4900, 25),
  ('syrligt', 'rabarberbrak', 'Rabarberbråk',
   'Rabarbern skulle bara smaka lite. Nu bråkar den med havssaltet om vem som vann.',
   'Potatis, rapsolja, rabarberpulver, citronsyra, havssalt.',
   'Kärv rabarbersyra som drar ihop munnen, följd av rent salt.',
   4, 29, '/products/version-2/rabarberbrak.png', 4900, 25),
  ('syrligt', 'surkalskalas', 'Surkålskalas',
   'Surkålen bjöd in till fest. Kumminen kom först och gick sist.',
   'Potatis, rapsolja, surkålspulver, ättikspulver, kummin, havssalt.',
   'Mjölksyrad kål, skarp ättika och varm kummin i avslutet.',
   2, 17, '/products/version-2/surkalskalas.png', 4900, 25),
  ('umami', 'misomagi', 'Misomagi',
   'Misopastan trollade fram djupet. Sesamen var assistent och tog alla applåder.',
   'Potatis, rapsolja, misopulver, rostad sesam, sojapulver, havssalt.',
   'Salt och fyllig umami med rostad sesam och en mild jäst sötma.',
   5, 42, '/products/version-2/misomagi.png', 4900, 25),
  ('umami', 'svampsvammel', 'Svampsvammel',
   'Karljohanssvampen pratade om skogen hela kvällen. Timjanen nickade artigt.',
   'Potatis, rapsolja, karljohanssvamp, lökpulver, timjan, havssalt.',
   'Jordig svamp och rostad lök, med örtig timjan som lyfter.',
   4, 52, '/products/version-2/svampsvammel.png', 4900, 25),
  ('vilda-kort', 'lakritschock', 'Lakritschock',
   'Hallonet trodde att det var lördagsgodis. Saltlakritsen hade andra planer.',
   'Potatis, rapsolja, hallonpulver, lakritsextrakt, salmiak, havssalt.',
   'Syrligt hallon först, sedan tar saltlakritsen över och stannar länge.',
   3, 47, '/products/version-2/lakritschock.png', 4900, 25),
  ('vilda-kort', 'kaffekrasch', 'Kaffekrasch',
   'Espresson kraschade in på frukosten. Kardemumman försökte rädda situationen.',
   'Potatis, rapsolja, espressopulver, kardemumma, rårörsocker, havssalt.',
   'Rostad kaffebeska, kryddig kardemumma och en lätt sötma.',
   2, 24, '/products/version-2/kaffekrasch.png', 4900, 25),
  ('vilda-kort', 'sillrora', 'Sillröra',
   'Vår julsmak. Sillen smet ut ur burken och tog med sig gräddfilen och gräslöken.',
   'Potatis, rapsolja, sillpulver, gräddfilspulver, gräslök, havssalt.',
   'Söt inlagd sill, syrlig gräddfil och frisk gräslök, som på julbordet.',
   3, 12, '/products/version-2/sillrora.png', 4900, 25)
) as sample(category_slug, slug, name, description, ingredients, taste_profile, rating_stars, review_count, image_path, price_ore, stock)
join public.categories on categories.slug = sample.category_slug;

commit;
