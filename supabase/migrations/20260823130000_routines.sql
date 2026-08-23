-- Routines: reusable workout templates.
--
-- Three tables rather than a JSON column, because the live workout and analytics both need
-- to query sets by exercise, and because a set is a row the user edits individually.
--
-- The children carry no user_id. Ownership is reached through the parent in every policy --
-- normalised, so ownership cannot drift between a routine and its sets, and cheap because
-- the foreign keys are indexed.

create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  description text,
  -- ISO day of week, 1 = Monday. Null means the routine is not tied to a day.
  target_day smallint check (target_day between 1 and 7),
  position integer not null default 0,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.routines.archived_at is
  'Archived routines stay for history and for un-archiving; they are hidden from the list.';

create table public.routine_exercises (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.routines (id) on delete cascade,
  -- restrict, not cascade: silently dropping an exercise from a routine because the user
  -- deleted it from their library would be discarding their work without saying so. The
  -- delete is refused instead, and the UI explains why.
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  position integer not null,
  notes text,
  rest_seconds integer check (rest_seconds between 0 and 1800),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.routine_sets (
  id uuid primary key default gen_random_uuid(),
  routine_exercise_id uuid not null references public.routine_exercises (id) on delete cascade,
  position integer not null,
  target_reps smallint check (target_reps between 0 and 1000),
  target_weight numeric(6, 2) check (target_weight >= 0),
  target_seconds integer check (target_seconds between 0 and 86400),
  is_warmup boolean not null default false,
  created_at timestamptz not null default now()
);

comment on column public.routine_sets.position is
  'Deliberately not unique per parent: reordering swaps positions, which would violate a '
  'unique constraint mid-update. Reads order by (position, created_at) so a transient tie is '
  'still deterministic.';

create index routines_user_id_idx on public.routines (user_id, position);
create index routine_exercises_routine_id_idx on public.routine_exercises (routine_id, position);
create index routine_exercises_exercise_id_idx on public.routine_exercises (exercise_id);
create index routine_sets_parent_idx on public.routine_sets (routine_exercise_id, position);

create trigger routines_touch_updated_at
before update on public.routines
for each row execute function public.touch_updated_at();

create trigger routine_exercises_touch_updated_at
before update on public.routine_exercises
for each row execute function public.touch_updated_at();

alter table public.routines enable row level security;
alter table public.routine_exercises enable row level security;
alter table public.routine_sets enable row level security;

grant select, insert, update, delete on public.routines to authenticated;
grant select, insert, update, delete on public.routine_exercises to authenticated;
grant select, insert, update, delete on public.routine_sets to authenticated;

create policy "a user reaches only their own routines"
on public.routines for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "routine exercises follow their routine"
on public.routine_exercises for all to authenticated
using (
  exists (
    select 1 from public.routines r
    where r.id = routine_id and r.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.routines r
    where r.id = routine_id and r.user_id = (select auth.uid())
  )
);

create policy "routine sets follow their exercise"
on public.routine_sets for all to authenticated
using (
  exists (
    select 1
    from public.routine_exercises re
    join public.routines r on r.id = re.routine_id
    where re.id = routine_exercise_id and r.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.routine_exercises re
    join public.routines r on r.id = re.routine_id
    where re.id = routine_exercise_id and r.user_id = (select auth.uid())
  )
);
