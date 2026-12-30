-- =====================================================================
-- DEEZRAA SCENE PACK - Supabase schema and RLS policies
-- External download URLs only (no file storage / ZIP uploads).
-- Run this whole file once in: Supabase Dashboard -> SQL Editor -> New query
-- It is safe to re-run (idempotent).
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------

-- Admin allow-list. A signed-in user is an administrator ONLY if their
-- auth.users id exists in this table with role = 'admin'. Rows can only
-- be created from the SQL editor / service role (there is no client-side
-- insert/update/delete policy).
create table if not exists public.admin_profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  email        text not null,
  display_name text,
  role         text not null default 'admin' check (role in ('admin')),
  created_at   timestamptz not null default now()
);

create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  slug       text not null,
  created_at timestamptz not null default now(),
  constraint categories_name_key unique (name),
  constraint categories_slug_key unique (slug)
);

create table if not exists public.scene_packs (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (char_length(title) between 2 and 140),
  slug             text not null,
  movie_name       text not null check (char_length(movie_name) between 1 and 140),
  description      text not null default '' check (char_length(description) <= 5000),
  category_id      uuid references public.categories (id) on delete set null,
  thumbnail_url    text check (thumbnail_url is null or thumbnail_url ~* '^https?://'),
  thumbnail_path   text,
  download_type    text not null default 'external' check (download_type in ('external', 'drive', 'zip')),
  file_url         text check (file_url is null or file_url ~* '^https://'),
  file_path        text,
  file_size_label  text,
  file_size_bytes  bigint check (file_size_bytes is null or file_size_bytes >= 0),
  item_count       integer check (item_count is null or item_count >= 0),
  item_type        text not null default 'clips' check (item_type in ('clips', 'images', 'files')),
  status           text not null default 'draft' check (status in ('draft', 'published')),
  is_featured      boolean not null default false,
  upload_date      date not null default current_date,
  downloads        integer not null default 0 check (downloads >= 0),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint scene_packs_slug_key unique (slug),
  -- a published pack must have an external download link
  constraint scene_packs_published_needs_file check (status = 'draft' or file_url is not null)
);

-- Ensure upgraded projects allow 'external' download_type and https thumbnail URLs
do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'scene_packs_download_type_check'
      and conrelid = 'public.scene_packs'::regclass
  ) then
    alter table public.scene_packs drop constraint scene_packs_download_type_check;
  end if;
  alter table public.scene_packs
    add constraint scene_packs_download_type_check
    check (download_type in ('external', 'drive', 'zip'));
end $$;

create index if not exists scene_packs_status_date_idx on public.scene_packs (status, upload_date desc);
create index if not exists scene_packs_status_downloads_idx on public.scene_packs (status, downloads desc);
create index if not exists scene_packs_category_idx on public.scene_packs (category_id);

create table if not exists public.download_events (
  id            bigint generated always as identity primary key,
  scene_pack_id uuid not null references public.scene_packs (id) on delete cascade,
  created_at    timestamptz not null default now()
);

create index if not exists download_events_pack_idx on public.download_events (scene_pack_id, created_at desc);

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists scene_packs_set_updated_at on public.scene_packs;
create trigger scene_packs_set_updated_at
  before update on public.scene_packs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 2. HELPER FUNCTIONS
-- ---------------------------------------------------------------------

-- Is the current JWT user an authorized administrator (role = 'admin')?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Public visitors cannot write to download_events / scene_packs directly.
-- They call this function, which validates the pack and counts the download.
create or replace function public.record_download(p_pack_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.scene_packs where id = p_pack_id and status = 'published'
  ) then
    return;
  end if;

  insert into public.download_events (scene_pack_id) values (p_pack_id);
  update public.scene_packs set downloads = downloads + 1 where id = p_pack_id;
end;
$$;

revoke all on function public.record_download(uuid) from public;
grant execute on function public.record_download(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------

alter table public.admin_profiles  enable row level security;
alter table public.categories      enable row level security;
alter table public.scene_packs     enable row level security;
alter table public.download_events enable row level security;

-- admin_profiles: a user can read only their own row. No client writes.
drop policy if exists "admin_profiles: read own" on public.admin_profiles;
create policy "admin_profiles: read own" on public.admin_profiles
  for select to authenticated
  using (id = auth.uid());

-- categories: public read, admin write (role = 'admin' enforced via is_admin())
drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read" on public.categories
  for select to anon, authenticated
  using (true);

drop policy if exists "categories: admin insert" on public.categories;
create policy "categories: admin insert" on public.categories
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "categories: admin update" on public.categories;
create policy "categories: admin update" on public.categories
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "categories: admin delete" on public.categories;
create policy "categories: admin delete" on public.categories
  for delete to authenticated
  using (public.is_admin());

-- scene_packs: public can read PUBLISHED only; admins can read all & write
drop policy if exists "scene_packs: public read published" on public.scene_packs;
create policy "scene_packs: public read published" on public.scene_packs
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "scene_packs: admin insert" on public.scene_packs;
create policy "scene_packs: admin insert" on public.scene_packs
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "scene_packs: admin update" on public.scene_packs;
create policy "scene_packs: admin update" on public.scene_packs
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "scene_packs: admin delete" on public.scene_packs;
create policy "scene_packs: admin delete" on public.scene_packs
  for delete to authenticated
  using (public.is_admin());

-- download_events: only admins can read. Inserts happen via record_download().
drop policy if exists "download_events: admin read" on public.download_events;
create policy "download_events: admin read" on public.download_events
  for select to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------
-- 4. CREATE YOUR FIRST ADMIN (do this AFTER creating the user)
-- ---------------------------------------------------------------------
-- 1) Supabase Dashboard -> Authentication -> Users -> "Add user"
--    (enter email + password, tick "Auto Confirm User").
-- 2) Then run the statement below with that email:
--
--   insert into public.admin_profiles (id, email, role)
--   select id, email, 'admin' from auth.users where email = 'you@example.com'
--   on conflict (id) do update set role = 'admin';
--
-- 3) In Authentication -> Providers -> Email, DISABLE "Allow new users to
--    sign up" so nobody else can create accounts.
