-- Apply once after approval on a database already initialized by db/setup.sql.
begin;

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.admins enable row level security;

commit;
