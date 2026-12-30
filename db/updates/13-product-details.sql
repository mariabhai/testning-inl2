-- Apply once after approval on a database already initialized by db/setup.sql.
-- Adds the Stage 2 product fields, fills the five products by slug, and only
-- then makes the fields required. IDs, prices and categories are unchanged.
begin;

alter table public.products
  add column ingredients text,
  add column taste_profile text,
  add column rating_stars smallint,
  add column review_count integer;

update public.products p
set description = content.description,
    ingredients = content.ingredients,
    taste_profile = content.taste_profile,
    rating_stars = content.rating_stars,
    review_count = content.review_count
from (values
  ('jordgubbsstok',
   'Jordgubben tog med sig rosépeppar på picknick. Havssaltet dök upp oinbjudet.',
   'Potatis, rapsolja, jordgubbspulver, havssalt, rosépeppar.',
   'Bärsött först, en nypa salt och ett blommigt pepprigt avslut.',
   5, 127),
  ('limelarm',
   'Lime rycker upp dig ur soffan. Rökt chili ser till att du håller dig vaken.',
   'Potatis, rapsolja, limepulver, rökt chili, havssalt.',
   'Frisk limesyra först. Sedan kommer röken och hettan hänger kvar.',
   4, 84),
  ('dilldans',
   'Dillgurkan bjuder upp till dans. Senapen trampar dig lite på tårna.',
   'Potatis, rapsolja, gurkpulver, ättikspulver, dill, senapspulver, salt.',
   'Syrligt som lagen i gurkburken, med frisk dill och ett skarpt senapsbett.',
   3, 56),
  ('tryffeltrubbel',
   'Tryffeln dök upp i finkläder. Den svarta vitlöken åt upp alla snittar.',
   'Potatis, rapsolja, torkad svart vitlök, havssalt, torkad svart tryffel.',
   'Jordig tryffel, djup umami och en rund sötma från svart vitlök.',
   2, 31),
  ('kakaokrisp',
   'Kakaon trodde att det var efterrätt. Potatisen hade andra planer.',
   'Potatis, rapsolja, kakaopulver, havssalt.',
   'Rostad kakao med tydlig beska, salt krisp och ett torrt avslut.',
   1, 19)
) as content(slug, description, ingredients, taste_profile, rating_stars, review_count)
where p.slug = content.slug;

-- Fails, and rolls everything back, if any product is still missing a value.
alter table public.products
  alter column ingredients set not null,
  alter column taste_profile set not null,
  alter column rating_stars set not null,
  alter column review_count set not null,
  add constraint products_rating_stars_check check (rating_stars between 1 and 5),
  add constraint products_review_count_check check (review_count > 0);

commit;
