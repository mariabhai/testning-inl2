-- Apply after approval on an existing database.
begin;

alter table public.orders
  add column if not exists confirmation_email_sent_at timestamptz;

commit;
