-- =====================================================================
-- Akruti Interior Designer — Complete CMS Schema, RLS & Storage Policies
-- =====================================================================
-- Security practices followed:
--   • RLS enabled on every table in `public`
--   • Role helper kept in unexposed `private` schema (never `user_metadata`)
--   • Explicit `TO anon` / `TO authenticated` clauses (no deprecated auth.role())
--   • Both `USING` and `WITH CHECK` on every UPDATE policy
--   • Storage upsert policies cover SELECT + INSERT + UPDATE
--   • Locked Google reviews enforced by Postgres trigger
-- =====================================================================

create extension if not exists pgcrypto;
create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------
-- 1. PROFILES & ROLE HELPER
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  name text not null default '',
  role text not null default 'editor' check (role in ('owner', 'admin', 'editor')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);

-- Safe role lookup in private schema (bypasses RLS strictly to read own role)
create or replace function private.get_my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
  limit 1;
$$;

revoke all on function private.get_my_role() from public;
grant execute on function private.get_my_role() to authenticated;

-- Auto-create profile when a user signs up (defaults to editor unless first user)
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  user_count integer;
begin
  select count(*) into user_count from public.profiles;
  insert into public.profiles (id, email, name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_app_meta_data ->> 'name', split_part(coalesce(new.email, 'User'), '@', 1)),
    case when user_count = 0 then 'owner' else coalesce(new.raw_app_meta_data ->> 'role', 'editor') end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Generic updated_at trigger
create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 2. SITE SETTINGS (Single Row)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  draft jsonb not null default '{}'::jsonb,
  published jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create trigger trg_site_settings_updated
  before update on public.site_settings
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------
-- 3. PAGES (Section Builder)
-- ---------------------------------------------------------------------
create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  template text not null default 'custom' check (template in ('home', 'about', 'services', 'projects', 'project_detail', 'contact', 'custom')),
  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),
  is_core boolean not null default false,
  show_in_nav boolean not null default false,
  nav_order integer not null default 100,
  seo jsonb not null default '{}'::jsonb,
  draft jsonb not null default '{}'::jsonb,
  published jsonb,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_pages_slug on public.pages (slug);
create index if not exists idx_pages_status on public.pages (status);

create trigger trg_pages_updated
  before update on public.pages
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------
-- 4. HERO FILM (Single Row)
-- ---------------------------------------------------------------------
create table if not exists public.hero_film (
  id integer primary key default 1 check (id = 1),
  draft jsonb not null default '{}'::jsonb,
  published jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create trigger trg_hero_film_updated
  before update on public.hero_film
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------
-- 5. COLLECTIONS
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order integer not null default 0,
  enabled boolean not null default true,
  draft jsonb not null default '{}'::jsonb,
  published jsonb,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_order on public.services (sort_order);

create trigger trg_services_updated
  before update on public.services
  for each row execute function private.touch_updated_at();

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order integer not null default 0,
  status text not null default 'published' check (status in ('draft', 'published', 'hidden')),
  featured boolean not null default false,
  draft jsonb not null default '{}'::jsonb,
  published jsonb,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_order on public.projects (sort_order);
create index if not exists idx_projects_status on public.projects (status);

create trigger trg_projects_updated
  before update on public.projects
  for each row execute function private.touch_updated_at();

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  src text not null,
  thumb text not null,
  original text,
  width integer,
  height integer,
  category text not null default 'other' check (category in ('living', 'bedroom', 'kitchen', 'office', 'exterior', 'other')),
  title text not null,
  area text not null default 'Surat',
  alt text not null check (length(trim(alt)) > 0),
  is_real_photo boolean not null default true,
  tall boolean not null default false,
  featured_on_home boolean not null default false,
  sort_order integer not null default 0,
  project_id uuid references public.projects (id) on delete set null,
  status text not null default 'published' check (status in ('draft', 'published', 'hidden')),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_gallery_order on public.gallery_photos (sort_order);
create index if not exists idx_gallery_category on public.gallery_photos (category);
create index if not exists idx_gallery_project on public.gallery_photos (project_id);

create trigger trg_gallery_updated
  before update on public.gallery_photos
  for each row execute function private.touch_updated_at();

create table if not exists public.before_after_pairs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  location text not null default 'Surat',
  scope text not null default '',
  before_image text not null,
  after_image text not null,
  before_label text not null default 'Before',
  after_label text not null default 'After',
  is_real_pair boolean not null default false,
  enabled boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  badge text not null default 'Verified Google Review',
  text text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  source text not null default 'google',
  local_guide boolean not null default false,
  review_date date,
  google_url text,
  sort_order integer not null default 0,
  visible boolean not null default true,
  locked boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Enforce integrity: locked Google reviews cannot have author/text/rating altered
create or replace function private.protect_locked_review()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.locked = true then
    if new.author is distinct from old.author
       or new.text is distinct from old.text
       or new.rating is distinct from old.rating then
      raise exception 'Locked Google review text, author, and rating cannot be modified.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_locked_review on public.reviews;
create trigger trg_protect_locked_review
  before update on public.reviews
  for each row execute function private.protect_locked_review();

create table if not exists public.process_steps (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  title text not null,
  text text not null,
  sort_order integer not null default 0
);

create table if not exists public.why_points (
  id uuid primary key default gen_random_uuid(),
  number text not null,
  title text not null,
  text text not null,
  sort_order integer not null default 0
);

create table if not exists public.trust_items (
  id uuid primary key default gen_random_uuid(),
  text text not null,
  icon text not null default 'dot',
  sort_order integer not null default 0
);

create table if not exists public.counters (
  id uuid primary key default gen_random_uuid(),
  value numeric not null,
  decimals integer not null default 0,
  suffix text not null default '',
  label text not null,
  sort_order integer not null default 0
);

create table if not exists public.navigation (
  id integer primary key default 1 check (id = 1),
  draft jsonb not null default '{}'::jsonb,
  published jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.footer (
  id integer primary key default 1 check (id = 1),
  draft jsonb not null default '{}'::jsonb,
  published jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6. MEDIA LIBRARY
-- ---------------------------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  thumb_path text,
  kind text not null default 'image' check (kind in ('image', 'video', 'svg')),
  mime text not null default 'image/webp',
  size bigint not null default 0,
  width integer,
  height integer,
  duration numeric,
  alt text not null default '',
  tags text[] not null default '{}',
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_media_kind on public.media (kind);
create index if not exists idx_media_created on public.media (created_at desc);

-- ---------------------------------------------------------------------
-- 7. LEADS (Contact Form Inbox)
-- ---------------------------------------------------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null default '',
  property_type text not null default '3BHK',
  budget text not null default '',
  message text not null default '',
  source_page text not null default '/',
  ip_hash text,
  status text not null default 'new' check (status in ('new', 'contacted', 'site_visit', 'quoted', 'won', 'lost')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_leads_created on public.leads (created_at desc);
create index if not exists idx_leads_ip_created on public.leads (ip_hash, created_at desc);

create trigger trg_leads_updated
  before update on public.leads
  for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------
-- 8. VERSIONS, AUDIT LOG, REDIRECTS, PREVIEW & SCHEDULE
-- ---------------------------------------------------------------------
create table if not exists public.content_versions (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  entity_id text not null default 'global',
  snapshot jsonb not null,
  action text not null check (action in ('save', 'publish', 'restore')),
  label text,
  author uuid references auth.users (id) on delete set null,
  author_email text,
  created_at timestamptz not null default now()
);

create index if not exists idx_versions_entity on public.content_versions (entity, entity_id, created_at desc);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  actor_email text,
  action text not null,
  entity text not null,
  entity_id text,
  diff_summary text not null default '',
  ip_hint text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_created on public.audit_log (created_at desc);

create table if not exists public.redirects (
  id uuid primary key default gen_random_uuid(),
  from_path text not null unique,
  to_path text not null,
  status_code integer not null default 301,
  created_at timestamptz not null default now()
);

create table if not exists public.preview_tokens (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  created_by uuid references auth.users (id) on delete set null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.scheduled_publishes (
  id uuid primary key default gen_random_uuid(),
  label text not null default 'Scheduled publish',
  publish_at timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'published', 'cancelled', 'failed')),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  executed_at timestamptz
);

-- ---------------------------------------------------------------------
-- 9. ENABLE RLS ON EVERY TABLE
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.pages enable row level security;
alter table public.hero_film enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.before_after_pairs enable row level security;
alter table public.reviews enable row level security;
alter table public.process_steps enable row level security;
alter table public.why_points enable row level security;
alter table public.trust_items enable row level security;
alter table public.counters enable row level security;
alter table public.navigation enable row level security;
alter table public.footer enable row level security;
alter table public.media enable row level security;
alter table public.leads enable row level security;
alter table public.content_versions enable row level security;
alter table public.audit_log enable row level security;
alter table public.redirects enable row level security;
alter table public.preview_tokens enable row level security;
alter table public.scheduled_publishes enable row level security;

-- ---------------------------------------------------------------------
-- 10. RLS POLICIES
-- ---------------------------------------------------------------------
-- Profiles: users read own profile; owner manages all profiles
create policy "profiles_select_self_or_owner" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or private.get_my_role() in ('owner', 'admin'));

create policy "profiles_update_owner" on public.profiles
  for update to authenticated
  using (private.get_my_role() = 'owner')
  with check (private.get_my_role() = 'owner');

create policy "profiles_delete_owner" on public.profiles
  for delete to authenticated
  using (private.get_my_role() = 'owner');

-- Public read policies (only published/visible content; anon NEVER sees drafts/leads/audit/users)
create policy "pages_public_read_published" on public.pages
  for select to anon using (status = 'published');

create policy "pages_staff_all" on public.pages
  for select to authenticated using (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "pages_staff_insert" on public.pages
  for insert to authenticated with check (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "pages_staff_update" on public.pages
  for update to authenticated
  using (private.get_my_role() in ('owner', 'admin', 'editor'))
  with check (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "pages_owner_delete" on public.pages
  for delete to authenticated using (private.get_my_role() = 'owner' and is_core = false);

-- Single-row settings / hero / nav / footer: authenticated editors update drafts, owner/admin publish
do $$
declare
  tbl text;
begin
  foreach tbl in array array['site_settings', 'hero_film', 'navigation', 'footer'] loop
    execute format('create policy %I on public.%I for select to authenticated using (private.get_my_role() in (''owner'',''admin'',''editor''))', tbl || '_staff_select', tbl);
    execute format('create policy %I on public.%I for update to authenticated using (private.get_my_role() in (''owner'',''admin'',''editor'')) with check (private.get_my_role() in (''owner'',''admin'',''editor''))', tbl || '_staff_update', tbl);
    execute format('create policy %I on public.%I for insert to authenticated with check (private.get_my_role() in (''owner'',''admin''))', tbl || '_admin_insert', tbl);
  end loop;
end $$;

-- Services & Projects
create policy "services_public_read" on public.services for select to anon using (enabled = true and published is not null);
create policy "services_staff_read" on public.services for select to authenticated using (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "services_staff_write" on public.services for all to authenticated
  using (private.get_my_role() in ('owner', 'admin', 'editor'))
  with check (private.get_my_role() in ('owner', 'admin', 'editor'));

create policy "projects_public_read" on public.projects for select to anon using (status = 'published' and published is not null);
create policy "projects_staff_read" on public.projects for select to authenticated using (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "projects_staff_write" on public.projects for all to authenticated
  using (private.get_my_role() in ('owner', 'admin', 'editor'))
  with check (private.get_my_role() in ('owner', 'admin', 'editor'));

-- Gallery, Before/After, Reviews, Process, Why, Trust, Counters
create policy "gallery_public_read" on public.gallery_photos for select to anon using (status = 'published');
create policy "gallery_staff_all" on public.gallery_photos for all to authenticated
  using (private.get_my_role() in ('owner', 'admin', 'editor'))
  with check (private.get_my_role() in ('owner', 'admin', 'editor'));

create policy "ba_public_read" on public.before_after_pairs for select to anon using (enabled = true);
create policy "ba_staff_all" on public.before_after_pairs for all to authenticated
  using (private.get_my_role() in ('owner', 'admin', 'editor'))
  with check (private.get_my_role() in ('owner', 'admin', 'editor'));

create policy "reviews_public_read" on public.reviews for select to anon using (visible = true);
create policy "reviews_staff_all" on public.reviews for all to authenticated
  using (private.get_my_role() in ('owner', 'admin', 'editor'))
  with check (private.get_my_role() in ('owner', 'admin', 'editor'));

do $$
declare
  tbl text;
begin
  foreach tbl in array array['process_steps', 'why_points', 'trust_items', 'counters', 'redirects'] loop
    execute format('create policy %I on public.%I for select to anon using (true)', tbl || '_public_read', tbl);
    execute format('create policy %I on public.%I for all to authenticated using (private.get_my_role() in (''owner'',''admin'',''editor'')) with check (private.get_my_role() in (''owner'',''admin'',''editor''))', tbl || '_staff_all', tbl);
  end loop;
end $$;

-- Media: public read via Storage URL; metadata readable/writable by staff, delete by admin/owner
create policy "media_staff_select" on public.media for select to authenticated using (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "media_staff_insert" on public.media for insert to authenticated with check (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "media_staff_update" on public.media for update to authenticated
  using (private.get_my_role() in ('owner', 'admin', 'editor'))
  with check (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "media_admin_delete" on public.media for delete to authenticated using (private.get_my_role() in ('owner', 'admin'));

-- Leads: anon inserts go strictly through `submit-lead` Edge Function (service_role). Only owner/admin read/manage leads.
create policy "leads_admin_select" on public.leads for select to authenticated using (private.get_my_role() in ('owner', 'admin'));
create policy "leads_admin_update" on public.leads for update to authenticated
  using (private.get_my_role() in ('owner', 'admin'))
  with check (private.get_my_role() in ('owner', 'admin'));
create policy "leads_owner_delete" on public.leads for delete to authenticated using (private.get_my_role() = 'owner');

-- Versions & Audit Log: staff read versions; audit log read by admin/owner only
create policy "versions_staff_select" on public.content_versions for select to authenticated using (private.get_my_role() in ('owner', 'admin', 'editor'));
create policy "versions_staff_insert" on public.content_versions for insert to authenticated with check (private.get_my_role() in ('owner', 'admin', 'editor'));

create policy "audit_admin_select" on public.audit_log for select to authenticated using (private.get_my_role() in ('owner', 'admin'));
create policy "audit_staff_insert" on public.audit_log for insert to authenticated with check (private.get_my_role() in ('owner', 'admin', 'editor'));

-- Preview tokens & scheduled publishes: admin/owner only
create policy "preview_tokens_admin_all" on public.preview_tokens for all to authenticated
  using (private.get_my_role() in ('owner', 'admin'))
  with check (private.get_my_role() in ('owner', 'admin'));

create policy "scheduled_publishes_admin_all" on public.scheduled_publishes for all to authenticated
  using (private.get_my_role() in ('owner', 'admin'))
  with check (private.get_my_role() in ('owner', 'admin'));

-- ---------------------------------------------------------------------
-- 11. STORAGE BUCKETS & POLICIES
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 41943040, array['image/jpeg','image/png','image/webp','image/svg+xml','image/heic','video/mp4']),
  ('published', 'published', true, 10485760, array['application/json'])
on conflict (id) do nothing;

-- Media bucket: public read; staff SELECT+INSERT+UPDATE (required for upsert); admin/owner DELETE
create policy "storage_media_public_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');

create policy "storage_media_staff_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and private.get_my_role() in ('owner', 'admin', 'editor'));

create policy "storage_media_staff_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and private.get_my_role() in ('owner', 'admin', 'editor'))
  with check (bucket_id = 'media' and private.get_my_role() in ('owner', 'admin', 'editor'));

create policy "storage_media_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and private.get_my_role() in ('owner', 'admin'));

-- Published bucket: public read only (writes come strictly from publish Edge Function service role)
create policy "storage_published_public_read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'published');
