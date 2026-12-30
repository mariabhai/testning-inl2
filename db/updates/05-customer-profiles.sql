-- Apply once after approval on a database already initialized by db/setup.sql.
begin;

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null,
  last_name text not null,
  phone text not null,
  street_address text not null,
  postal_code text not null,
  city text not null
);

alter table public.profiles enable row level security;

commit;
