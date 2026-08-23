-- Workouts: what actually happened, as opposed to what was planned.
--
-- A completed workout keeps its own record. The routine it came from can be renamed,
-- reordered or deleted, and the exercise can be deleted from the library, without changing
-- history -- which is why the exercise name and tracking format are copied onto the workout
-- row rather than read through a join. This is the opposite choice from routine_exercises,
-- where a delete is refused: a template must stay consistent with the library, a record of
-- the past must not depend on it.
--
-- Ids are client-generated (uuidv7 in the browser) rather than server-assigned. That is what
-- makes a retried write an upsert of a row whose identity the client already chose, so a
-- flaky connection cannot produce two copies of the same set. The default is kept only for
-- rows created directly in SQL.

create type workout_status as enum ('active', 'completed', 'abandoned');

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- set null, not cascade: deleting a routine must not delete the workouts done from it.
  routine_id uuid references public.routines (id) on delete set null,
  routine_name text,
  status workout_status not null default 'active',
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint workouts_completed_has_timestamp check (
    (status = 'completed') = (completed_at is not null)
  )
);

-- One workout in progress per user. Without this, two devices could each open one and the
-- app would have to guess which is real.
create unique index workouts_one_active_per_user
on public.workouts (user_id)
where status = 'active';

create table public.workout_exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts (id) on delete cascade,
  exercise_id uuid references public.exercises (id) on delete set null,
  -- Snapshots. History reads these, never the exercise row, so it survives a rename or a
  -- deletion and renders with the format it was logged under.
  exercise_name text not null check (length(trim(exercise_name)) > 0),
  tracking_format tracking_format not null,
  position integer not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  workout_exercise_id uuid not null references public.workout_exercises (id) on delete cascade,
  position integer not null,
  weight numeric(6, 2) check (weight >= 0),
  reps smallint check (reps between 0 and 1000),
  seconds integer check (seconds between 0 and 86400),
  distance_metres numeric(8, 2) check (distance_metres >= 0),
  -- Rate of perceived exertion, the brief's optional effort field.
  rpe smallint check (rpe between 1 and 10),
  is_warmup boolean not null default false,
  -- Null means the set is planned but not done. The live workout writes this when it is
  -- marked complete, and analytics counts only rows that have it.
  completed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workouts_user_status_idx on public.workouts (user_id, status, started_at desc);
create index workouts_routine_id_idx on public.workouts (routine_id);
create index workout_exercises_workout_id_idx on public.workout_exercises (workout_id, position);
create index workout_exercises_exercise_id_idx on public.workout_exercises (exercise_id);
create index workout_sets_parent_idx on public.workout_sets (workout_exercise_id, position);

create trigger workouts_touch_updated_at
before update on public.workouts
for each row execute function public.touch_updated_at();

create trigger workout_exercises_touch_updated_at
before update on public.workout_exercises
for each row execute function public.touch_updated_at();

create trigger workout_sets_touch_updated_at
before update on public.workout_sets
for each row execute function public.touch_updated_at();

alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.workout_sets enable row level security;

grant select, insert, update, delete on public.workouts to authenticated;
grant select, insert, update, delete on public.workout_exercises to authenticated;
grant select, insert, update, delete on public.workout_sets to authenticated;

create policy "a user reaches only their own workouts"
on public.workouts for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "workout exercises follow their workout"
on public.workout_exercises for all to authenticated
using (
  exists (
    select 1 from public.workouts w
    where w.id = workout_id and w.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.workouts w
    where w.id = workout_id and w.user_id = (select auth.uid())
  )
);

create policy "workout sets follow their exercise"
on public.workout_sets for all to authenticated
using (
  exists (
    select 1
    from public.workout_exercises we
    join public.workouts w on w.id = we.workout_id
    where we.id = workout_exercise_id and w.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.workout_exercises we
    join public.workouts w on w.id = we.workout_id
    where we.id = workout_exercise_id and w.user_id = (select auth.uid())
  )
);
