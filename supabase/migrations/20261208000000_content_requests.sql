-- Content requests for the AI Creative Team app.
--
-- A content request is you asking the team for one piece of content for one
-- client, like "an Instagram carousel about our new menu, due Friday".
-- The fields mirror the AI Creative Team plugin's job: platform, format,
-- the request (brief) and whether it needs a visual.
--
-- Security: Row Level Security (RLS) is on, and every policy checks
-- owner_id = the signed-in user, so people only ever see their own requests.
-- A request can only be added to a client that belongs to the same person.
--
-- Run the clients and brand kits file (20261207000000) first.
-- How to apply: paste this whole file into Supabase > SQL Editor and press Run.
-- It is safe to run more than once.

-- 1. Content requests ---------------------------------------------------------
create table if not exists public.content_requests (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references public.clients (id) on delete cascade,
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(trim(title)) between 1 and 160),
  platform    text not null check (platform in (
                'instagram', 'facebook', 'linkedin', 'tiktok', 'x', 'threads',
                'youtube', 'pinterest', 'bluesky', 'email', 'blog', 'web')),
  format      text not null default 'post' check (format in (
                'post', 'carousel', 'reel', 'story', 'video', 'article', 'newsletter', 'ad')),
  brief       text not null check (char_length(trim(brief)) between 1 and 5000),
  goal        text check (goal in (
                'awareness', 'engagement', 'traffic', 'leads', 'sales', 'education', 'community')),
  visual      text not null default 'auto' check (visual in ('auto', 'none', 'image', 'video')),
  due_date    date,
  status      text not null default 'draft' check (status in ('draft', 'requested', 'in_progress', 'done')),
  notes       text check (char_length(notes) <= 5000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists content_requests_client_id_idx on public.content_requests (client_id);
create index if not exists content_requests_owner_id_idx  on public.content_requests (owner_id);

-- 2. Keep updated_at fresh on every edit (function made in the earlier file) ---
drop trigger if exists content_requests_set_updated_at on public.content_requests;
create trigger content_requests_set_updated_at
  before update on public.content_requests
  for each row execute function public.set_updated_at();

-- 3. Row Level Security -------------------------------------------------------
alter table public.content_requests enable row level security;

revoke all on public.content_requests from anon;
grant select, insert, update, delete on public.content_requests to authenticated;

drop policy if exists "Owners can read their content requests"   on public.content_requests;
drop policy if exists "Owners can add content requests"          on public.content_requests;
drop policy if exists "Owners can edit their content requests"   on public.content_requests;
drop policy if exists "Owners can delete their content requests" on public.content_requests;

create policy "Owners can read their content requests" on public.content_requests
  for select to authenticated
  using (owner_id = (select auth.uid()));

create policy "Owners can add content requests" on public.content_requests
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.clients c
      where c.id = client_id and c.owner_id = (select auth.uid())
    )
  );

create policy "Owners can edit their content requests" on public.content_requests
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.clients c
      where c.id = client_id and c.owner_id = (select auth.uid())
    )
  );

create policy "Owners can delete their content requests" on public.content_requests
  for delete to authenticated
  using (owner_id = (select auth.uid()));
