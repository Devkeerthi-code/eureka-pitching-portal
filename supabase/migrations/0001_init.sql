-- Eureka! Pitching — initial schema
-- Run this in the Supabase SQL editor (or via `supabase db push`) on a fresh project.

-- ─────────────────────────────────────────────────────────────────────────
-- Extensions
-- ─────────────────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────────
-- Enums
-- ─────────────────────────────────────────────────────────────────────────
do $$ begin
  create type app_role as enum ('participant', 'organiser');
exception when duplicate_object then null; end $$;

do $$ begin
  create type result_position as enum ('first', 'second', 'third');
exception when duplicate_object then null; end $$;

do $$ begin
  create type certificate_type as enum ('participation', 'winner');
exception when duplicate_object then null; end $$;

-- ─────────────────────────────────────────────────────────────────────────
-- Teams
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  team_id text not null unique,                 -- e.g. EUREKA26-T004 (business identifier, used in QR)
  team_name text not null,
  leader_name text not null,
  leader_email text not null,
  leader_phone text,
  college_year text,
  team_size int not null check (team_size >= 1 and team_size <= 7),
  track text,
  startup_description text,
  problem text,
  solution text,
  target_customers text,
  startup_stage text,
  funding_stage text,
  achievements text,
  website text,
  team_fit text,
  additional_information text,

  checked_in boolean not null default false,
  checked_in_at timestamptz,
  checked_in_by uuid references auth.users(id),

  pitch_order int,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists teams_leader_email_key on public.teams (lower(leader_email));

-- ─────────────────────────────────────────────────────────────────────────
-- Profiles — maps an auth.users row to a role, and (for participants) a team
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role app_role not null default 'participant',
  team_id uuid references public.teams(id) on delete set null,
  created_at timestamptz not null default now()
);

-- A participant profile must reference a team; organisers must not.
alter table public.profiles
  add constraint profiles_role_team_consistency
  check (
    (role = 'participant' and team_id is not null)
    or (role = 'organiser' and team_id is null)
  );

-- ─────────────────────────────────────────────────────────────────────────
-- Results
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  position result_position not null unique,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- Certificates
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  certificate_type certificate_type not null,
  storage_path text not null,
  published boolean not null default false,
  uploaded_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (team_id, certificate_type)
);

-- ─────────────────────────────────────────────────────────────────────────
-- updated_at triggers
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_teams_updated_at on public.teams;
create trigger trg_teams_updated_at before update on public.teams
  for each row execute function public.set_updated_at();

drop trigger if exists trg_results_updated_at on public.results;
create trigger trg_results_updated_at before update on public.results
  for each row execute function public.set_updated_at();

drop trigger if exists trg_certificates_updated_at on public.certificates;
create trigger trg_certificates_updated_at before update on public.certificates
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────
-- Helper: is the current auth user an organiser?
-- SECURITY DEFINER so it can read profiles even under strict RLS, without
-- letting callers read other people's profile rows directly.
-- ─────────────────────────────────────────────────────────────────────────
create or replace function public.is_organiser()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'organiser'
  );
$$;

-- The current user's own team row id (participants only).
create or replace function public.current_team_id()
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select team_id from public.profiles where id = auth.uid();
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────────────────────────────────
alter table public.teams enable row level security;
alter table public.profiles enable row level security;
alter table public.results enable row level security;
alter table public.certificates enable row level security;

-- teams: organisers see/edit everything; participants see only their own team.
drop policy if exists teams_select on public.teams;
create policy teams_select on public.teams
  for select
  using (
    public.is_organiser()
    or id = public.current_team_id()
  );

drop policy if exists teams_write_organiser on public.teams;
create policy teams_write_organiser on public.teams
  for all
  using (public.is_organiser())
  with check (public.is_organiser());

-- profiles: a user can read their own profile; organisers can read all.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select
  using (id = auth.uid() or public.is_organiser());

-- profiles are provisioned by organisers/server-side (service role) only —
-- no client-side insert/update/delete policy is granted, so regular users
-- (participant or organiser) cannot self-modify roles or team mapping.

-- results: everyone (including anonymous, via a public policy on the anon
-- role) may read published results; organisers may read/write everything.
drop policy if exists results_select_published on public.results;
create policy results_select_published on public.results
  for select
  using (published = true or public.is_organiser());

drop policy if exists results_write_organiser on public.results;
create policy results_write_organiser on public.results
  for all
  using (public.is_organiser())
  with check (public.is_organiser());

-- certificates: participants may read only their own team's *published*
-- certificate rows; organisers may read/write everything.
drop policy if exists certificates_select on public.certificates;
create policy certificates_select on public.certificates
  for select
  using (
    public.is_organiser()
    or (published = true and team_id = public.current_team_id())
  );

drop policy if exists certificates_write_organiser on public.certificates;
create policy certificates_write_organiser on public.certificates
  for all
  using (public.is_organiser())
  with check (public.is_organiser());

-- ─────────────────────────────────────────────────────────────────────────
-- Public/anon read access
-- Anonymous (not-logged-in) visitors may read only published results, for
-- the public /results page. They get no access to teams/profiles/certs.
-- ─────────────────────────────────────────────────────────────────────────
grant usage on schema public to anon, authenticated;
grant select on public.results to anon, authenticated;
grant select, insert, update, delete on public.teams to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.certificates to authenticated;

-- Note: table-level grants above are intentionally broad; RLS policies
-- above are what actually restrict row access. Table grants without RLS
-- would be unsafe — RLS is enabled on every table above.

-- ─────────────────────────────────────────────────────────────────────────
-- Storage: private certificates bucket
-- Create the bucket itself from the Supabase dashboard/CLI as private:
--   supabase storage buckets create certificates --private
-- The policies below assume objects are stored at: <team_id>/<certificate_type>.pdf
-- ─────────────────────────────────────────────────────────────────────────
-- Organisers can do anything in the certificates bucket.
drop policy if exists certificates_storage_organiser on storage.objects;
create policy certificates_storage_organiser on storage.objects
  for all
  using (bucket_id = 'certificates' and public.is_organiser())
  with check (bucket_id = 'certificates' and public.is_organiser());

-- Participants can read only objects whose path is prefixed with their own
-- team's business team_id AND only when a matching certificate row is
-- published. This is enforced primarily via the API route (which issues
-- short-lived signed URLs after checking the certificates table), not via
-- this storage policy alone — direct bucket reads by participants are not
-- granted, so all participant downloads must go through the server route.
