-- Profiles and the exercise catalogue.
--
-- The project has "automatically expose new tables" off and the automatic-RLS trigger on,
-- so every table here is fail-closed by default: RLS is stated explicitly anyway (so the
-- migration is self-documenting and correct without the trigger), and each table's access
-- is granted by hand.

create type weight_unit as enum ('kg', 'lb');
create type length_unit as enum ('cm', 'in');
create type training_goal as enum ('strength', 'muscle_gain', 'weight_loss', 'general_fitness', 'endurance');
create type experience_level as enum ('beginner', 'intermediate', 'advanced');

-- How a movement is logged. This is the field the product actually turns on, and the
-- source dataset does not carry it -- see scripts/lib/map-exercise.mjs.
create type tracking_format as enum ('weight_reps', 'reps', 'time', 'distance_time', 'assisted_weight');

create type exercise_category as enum (
  'strength', 'stretching', 'plyometrics', 'powerlifting',
  'olympic_weightlifting', 'strongman', 'cardio'
);

-- Keeps updated_at honest without trusting the client's clock.
create function public.touch_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  unit_weight weight_unit not null default 'kg',
  unit_length length_unit not null default 'cm',
  locale text not null default 'en',
  time_zone text not null default 'UTC',
  goal training_goal,
  experience experience_level,
  training_days_per_week smallint check (training_days_per_week between 1 and 7),
  default_rest_seconds integer not null default 90 check (default_rest_seconds between 0 and 1800),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'One row per user, created automatically on first sign-in.';

create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

-- A Google account becomes a profile without the client having to ask for one.
create function public.handle_new_user() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- One table, not exercises + custom_exercises: two tables would force a polymorphic
-- foreign key in routine_exercises and a UNION on every search. owner_id null means
-- curated and visible to everyone; owner_id set means private to that user.
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users (id) on delete cascade,
  slug text unique,
  name text not null check (length(trim(name)) > 0),
  alt_name text,
  category exercise_category not null,
  equipment text not null default 'other',
  level text,
  mechanic text,
  force text,
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  instructions text[] not null default '{}',
  images text[] not null default '{}',
  tracking_format tracking_format not null,
  default_rest_seconds integer not null default 90 check (default_rest_seconds between 0 and 1800),
  is_unilateral boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Curated rows are identified by slug; custom rows have none.
  constraint exercises_slug_only_when_curated check (owner_id is null or slug is null)
);

comment on column public.exercises.owner_id is 'null = curated catalogue, readable by every user.';

create trigger exercises_touch_updated_at
before update on public.exercises
for each row execute function public.touch_updated_at();

create index exercises_owner_id_idx on public.exercises (owner_id);
create index exercises_category_idx on public.exercises (category);
create index exercises_primary_muscles_idx on public.exercises using gin (primary_muscles);
-- Name search is the library's main entry point; trigram beats prefix matching for
-- "bench" finding "Barbell Bench Press".
create extension if not exists pg_trgm;
create index exercises_name_trgm_idx on public.exercises using gin (name gin_trgm_ops);

alter table public.profiles enable row level security;
alter table public.exercises enable row level security;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.exercises to authenticated;

create policy "profiles are private to their owner"
on public.profiles for select to authenticated
using (id = (select auth.uid()));

create policy "a user may edit only their own profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

-- The one deliberately shared read in the schema: the curated catalogue.
create policy "curated exercises are readable by everyone, custom ones only by their owner"
on public.exercises for select to authenticated
using (owner_id is null or owner_id = (select auth.uid()));

create policy "a user may create only their own custom exercises"
on public.exercises for insert to authenticated
with check (owner_id = (select auth.uid()));

create policy "a user may edit only their own custom exercises"
on public.exercises for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "a user may delete only their own custom exercises"
on public.exercises for delete to authenticated
using (owner_id = (select auth.uid()));
