create table radios (
  id uuid primary key default gen_random_uuid(),
  config jsonb not null check (pg_column_size(config) < 400000),
  created_at timestamptz default now()
);
alter table radios enable row level security;
-- No select policy: nobody can list all radios. Reading goes through get_radio.
create policy "anyone can create" on radios for insert to anon with check (true);
create function get_radio(radio_id uuid) returns jsonb
language sql security definer set search_path = public
as $$ select config from radios where id = radio_id $$;
