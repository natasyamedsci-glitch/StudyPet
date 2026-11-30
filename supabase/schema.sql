-- ============================================================
-- STUDYPET v2 — Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- After running: enable Email auth in Auth → Providers
-- ============================================================

-- ============ PROFILES (public-safe card data) ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  card_no bigint generated always as identity,
  handle text unique check (handle ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null default 'Scholar' check (char_length(display_name) between 1 and 30),
  title text check (char_length(title) <= 40),
  study_goal text check (char_length(study_goal) <= 80),
  favorite_subject text check (char_length(favorite_subject) <= 30),
  card_theme text not null default 'lavender',
  avatar_pet jsonb not null default '{}'::jsonb,   -- {species, stage, equipped:{...}}
  level int not null default 1,
  leaderboard_opt_in boolean not null default false,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile row on sign-up
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, handle)
  values (
    new.id,
    coalesce(left(new.raw_user_meta_data->>'username', 30), 'Scholar'),
    'scholar_' || substr(replace(new.id::text, '-', ''), 1, 8)
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users for each row execute function public.handle_new_user();

-- ============ USER STATE SNAPSHOT ============
create table public.user_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  schema_version int not null default 1,
  client_updated_at timestamptz not null,
  updated_at timestamptz not null default now()
);

-- ============ FOCUS SESSIONS (normalized) ============
create table public.focus_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  client_id text not null,
  subject text,
  mode text,
  duration_min int not null check (duration_min between 1 and 360),
  started_at timestamptz,
  ended_at timestamptz not null,
  local_date date not null,
  interruptions int not null default 0,
  exp int not null default 0,
  coins int not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, client_id)
);
create index focus_sessions_date_idx on public.focus_sessions (local_date);
create index focus_sessions_user_date_idx on public.focus_sessions (user_id, local_date);

-- Basic anti-cheat: reject sessions with impossible timestamps
create or replace function public.validate_session() returns trigger
language plpgsql as $$
begin
  if new.ended_at > now() + interval '5 minutes' then
    raise exception 'Session ends in the future';
  end if;
  -- Skip strict check for backfilled legacy sessions (started_at may be null)
  if new.started_at is not null
     and extract(epoch from (new.ended_at - new.started_at)) / 60.0 < new.duration_min * 0.8 then
    raise exception 'Session timestamps do not match duration';
  end if;
  return new;
end $$;

create trigger trg_validate_session before insert on public.focus_sessions
  for each row execute function public.validate_session();

-- ============ WRAPPED SNAPSHOTS ============
create table public.wrapped_snapshots (
  user_id uuid not null references auth.users(id) on delete cascade,
  period_type text not null check (period_type in ('month','year')),
  period_key text not null,              -- '2026-11' or '2026'
  data jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, period_type, period_key)
);

-- ============ AI PLANS (also used for daily quota) ============
create table public.ai_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  input_summary jsonb not null,
  plan jsonb not null,
  provider text,
  created_at timestamptz not null default now()
);
create index ai_plans_user_created_idx on public.ai_plans (user_id, created_at desc);

-- ============ ROW LEVEL SECURITY ============
alter table public.profiles          enable row level security;
alter table public.user_state        enable row level security;
alter table public.focus_sessions    enable row level security;
alter table public.wrapped_snapshots enable row level security;
alter table public.ai_plans          enable row level security;

-- profiles: each user reads/updates only their own row
create policy "own profile read"   on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- user_state: full CRUD on own row only
create policy "own state all" on public.user_state
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- focus_sessions: read and insert own rows; no update/delete from client
create policy "own sessions read"   on public.focus_sessions for select using (auth.uid() = user_id);
create policy "own sessions insert" on public.focus_sessions for insert with check (auth.uid() = user_id);

-- wrapped_snapshots: full CRUD on own rows
create policy "own wrapped all" on public.wrapped_snapshots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ai_plans: read own rows only; inserts happen from Edge Function (service role)
create policy "own plans read" on public.ai_plans for select using (auth.uid() = user_id);

-- ============ LEADERBOARD (privacy-safe SECURITY DEFINER function) ============
create or replace function public.get_leaderboard(p_period text, p_limit int default 50)
returns table (
  rank bigint, handle text, display_name text,
  avatar_pet jsonb, level int, minutes bigint, is_me boolean
)
language sql security definer set search_path = public stable as $$
  with bounds as (
    select case p_period
      when 'weekly'  then date_trunc('week',  now())::date
      when 'monthly' then date_trunc('month', now())::date
      when 'yearly'  then date_trunc('year',  now())::date
    end as start_date
  ),
  daily as (   -- cap counted minutes per user per day at 16h (anti-cheat)
    select fs.user_id, fs.local_date, least(sum(fs.duration_min), 960) as mins
    from public.focus_sessions fs, bounds b
    where b.start_date is not null and fs.local_date >= b.start_date
    group by fs.user_id, fs.local_date
  ),
  agg as (
    select user_id, sum(mins)::bigint as minutes from daily group by user_id
  ),
  ranked as (
    select a.user_id, a.minutes, rank() over (order by a.minutes desc) as rnk
    from agg a join public.profiles p on p.id = a.user_id and p.leaderboard_opt_in
  )
  select r.rnk, p.handle, p.display_name, p.avatar_pet, p.level, r.minutes,
         (r.user_id = auth.uid()) as is_me
  from ranked r join public.profiles p on p.id = r.user_id
  where r.rnk <= p_limit or r.user_id = auth.uid()
  order by r.rnk, p.handle;
$$;
revoke all on function public.get_leaderboard(text, int) from public;
grant execute on function public.get_leaderboard(text, int) to authenticated;

-- ============ HANDLE AVAILABILITY CHECK ============
create or replace function public.is_handle_available(p_handle text) returns boolean
language sql security definer set search_path = public stable as $$
  select not exists (
    select 1 from public.profiles where handle = lower(p_handle) and id <> auth.uid()
  );
$$;
grant execute on function public.is_handle_available(text) to authenticated;

-- ============ DELETE MY CLOUD DATA (GDPR right to erasure) ============
create or replace function public.delete_my_cloud_data() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.wrapped_snapshots where user_id = auth.uid();
  delete from public.ai_plans          where user_id = auth.uid();
  delete from public.focus_sessions    where user_id = auth.uid();
  delete from public.user_state        where user_id = auth.uid();
  update public.profiles set leaderboard_opt_in = false, avatar_pet = '{}'::jsonb where id = auth.uid();
end $$;
grant execute on function public.delete_my_cloud_data() to authenticated;
