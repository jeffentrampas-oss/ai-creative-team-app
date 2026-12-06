-- Clients and brand kits for the AI Creative Team app.
--
-- Agency model: one signed-in account manages many clients (businesses).
-- Each client has a brand kit. The table allows more than one kit per client
-- later on, but the app creates and shows just one for now.
--
-- Security: Row Level Security (RLS) is on for both tables, and every policy
-- checks owner_id = the signed-in user, so people only ever see their own rows.
--
-- How to apply: paste this whole file into Supabase > SQL Editor and press Run.
-- It is safe to run more than once.

-- 1. Clients ---------------------------------------------------------------
create table if not exists public.clients (
  id            uuid primary key default gen_random_uuid(),
  owner_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name          text not null check (char_length(trim(name)) between 1 and 120),
  contact_name  text check (char_length(contact_name) <= 120),
  contact_email text check (char_length(contact_email) <= 254),
  industry      text check (char_length(industry) <= 120),
  website       text check (char_length(website) <= 500),
  notes         text check (char_length(notes) <= 5000),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists clients_owner_id_idx on public.clients (owner_id);

-- 2. Brand kits ------------------------------------------------------------
create table if not exists public.brand_kits (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references public.clients (id) on delete cascade,
  owner_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null default 'Main' check (char_length(trim(name)) between 1 and 120),
  logo_url        text check (char_length(logo_url) <= 1000),
  primary_color   text check (primary_color   ~ '^#[0-9A-Fa-f]{6}$'),
  secondary_color text check (secondary_color ~ '^#[0-9A-Fa-f]{6}$'),
  accent_color    text check (accent_color    ~ '^#[0-9A-Fa-f]{6}$'),
  heading_font    text check (char_length(heading_font) <= 120),
  body_font       text check (char_length(body_font) <= 120),
  voice           text check (char_length(voice) <= 5000),
  audience        text check (char_length(audience) <= 5000),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists brand_kits_client_id_idx on public.brand_kits (client_id);
create index if not exists brand_kits_owner_id_idx  on public.brand_kits (owner_id);

-- 3. Keep updated_at fresh on every edit ------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists clients_set_updated_at on public.clients;
create trigger clients_set_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

drop trigger if exists brand_kits_set_updated_at on public.brand_kits;
create trigger brand_kits_set_updated_at
  before update on public.brand_kits
  for each row execute function public.set_updated_at();

-- 4. Row Level Security ------------------------------------------------------
alter table public.clients    enable row level security;
alter table public.brand_kits enable row level security;

-- Signed-in users may use these tables; RLS below limits them to their own rows.
-- Visitors who are not signed in get nothing.
revoke all on public.clients, public.brand_kits from anon;
grant select, insert, update, delete on public.clients, public.brand_kits to authenticated;

-- Clients: owner only.
drop policy if exists "Owners can read their clients"   on public.clients;
drop policy if exists "Owners can add clients"          on public.clients;
drop policy if exists "Owners can edit their clients"   on public.clients;
drop policy if exists "Owners can delete their clients" on public.clients;

create policy "Owners can read their clients" on public.clients
  for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Owners can add clients" on public.clients
  for insert to authenticated
  with check (owner_id = (select auth.uid()));

create policy "Owners can edit their clients" on public.clients
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "Owners can delete their clients" on public.clients
  for delete to authenticated
  using (owner_id = (select auth.uid()));

-- Brand kits: owner only, and the kit's client must belong to the same owner.
drop policy if exists "Owners can read their brand kits"   on public.brand_kits;
drop policy if exists "Owners can add brand kits"          on public.brand_kits;
drop policy if exists "Owners can edit their brand kits"   on public.brand_kits;
drop policy if exists "Owners can delete their brand kits" on public.brand_kits;

create policy "Owners can read their brand kits" on public.brand_kits
  for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Owners can add brand kits" on public.brand_kits
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.clients c
      where c.id = client_id and c.owner_id = (select auth.uid())
    )
  );

create policy "Owners can edit their brand kits" on public.brand_kits
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.clients c
      where c.id = client_id and c.owner_id = (select auth.uid())
    )
  );

create policy "Owners can delete their brand kits" on public.brand_kits
  for delete to authenticated
  using (owner_id = (select auth.uid()));
