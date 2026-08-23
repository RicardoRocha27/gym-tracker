-- Progress, which is what the brief says the app is for: proving something changed.
--
-- Three reads, all security invoker, so RLS scopes every row to the caller's own workouts.
--
-- Warm-ups are excluded throughout, matching how the rest of the app reads them: they are how
-- you got to the working sets, and counting them makes a heavy day look like a light one.
--
-- Estimated one-rep max is Epley -- weight * (1 + reps / 30) -- and only for sets of 1 to 12.
-- The formula is a straight line fitted to low reps and it overstates badly past that, so a
-- twenty-rep set contributes to the weight record and to volume, but not to this.

-- What this session beat. One row per exercise that set a record, and nothing for the rest.
--
-- A first-ever performance is not a record: there is nothing to have beaten, and reporting one
-- would mean every exercise in a first workout claimed a personal best.
--
-- One record per exercise, the most direct one that applies to how the exercise is tracked. A
-- heavier top set is the plainer claim than a better estimate, so weight is preferred to e1rm
-- when both moved.
create function public.get_workout_prs(p_workout_id uuid)
returns table (
  exercise_id uuid,
  exercise_name text,
  kind text,
  value numeric,
  previous_best numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  with this as (
    select coalesce(completed_at, started_at) as ran_at
    from public.workouts
    where id = p_workout_id
  ),
  today as (
    select
      we.exercise_id,
      we.exercise_name,
      we.tracking_format,
      max(s.weight) as best_weight,
      max(
        case
          when s.reps between 1 and 12 and s.weight is not null
          then s.weight * (1 + s.reps / 30.0)
        end
      ) as best_e1rm,
      max(s.reps)::numeric as best_reps,
      max(s.seconds)::numeric as best_seconds
    from public.workout_exercises we
    join public.workout_sets s on s.workout_exercise_id = we.id
    where we.workout_id = p_workout_id
      and we.exercise_id is not null
      and s.completed_at is not null
      and not s.is_warmup
    group by we.exercise_id, we.exercise_name, we.tracking_format
  ),
  earlier as (
    select
      we.exercise_id,
      max(s.weight) as best_weight,
      max(
        case
          when s.reps between 1 and 12 and s.weight is not null
          then s.weight * (1 + s.reps / 30.0)
        end
      ) as best_e1rm,
      max(s.reps)::numeric as best_reps,
      max(s.seconds)::numeric as best_seconds
    from public.workout_exercises we
    join public.workouts w on w.id = we.workout_id
    join public.workout_sets s on s.workout_exercise_id = we.id
    cross join this
    where w.status = 'completed'
      and w.id <> p_workout_id
      -- Earlier by when it was finished, so looking back at an old workout reports what it
      -- beat at the time rather than measuring it against sessions that came after.
      and coalesce(w.completed_at, w.started_at) < this.ran_at
      and s.completed_at is not null
      and not s.is_warmup
      and we.exercise_id in (select t.exercise_id from today t)
    group by we.exercise_id
  )
  select
    t.exercise_id,
    t.exercise_name,
    record.kind,
    record.value,
    record.previous_best
  from today t
  join earlier e on e.exercise_id = t.exercise_id
  cross join lateral (
    select candidate.kind, candidate.value, candidate.previous_best
    from (
      values
        ('weight', t.best_weight, e.best_weight, t.tracking_format in ('weight_reps', 'assisted_weight')),
        ('e1rm', t.best_e1rm, e.best_e1rm, t.tracking_format in ('weight_reps', 'assisted_weight')),
        ('reps', t.best_reps, e.best_reps, t.tracking_format = 'reps'),
        ('seconds', t.best_seconds, e.best_seconds, t.tracking_format in ('time', 'distance_time'))
    ) as candidate(kind, value, previous_best, applies)
    where candidate.applies
      and candidate.value is not null
      and candidate.previous_best is not null
      and candidate.value > candidate.previous_best
    order by array_position(array['weight', 'e1rm', 'reps', 'seconds'], candidate.kind)
    limit 1
  ) as record
$$;

grant execute on function public.get_workout_prs(uuid) to authenticated;

-- One exercise over time, a point per session. What a chart is drawn from.
create function public.get_exercise_history(p_exercise_id uuid)
returns table (
  workout_id uuid,
  performed_at timestamptz,
  best_weight numeric,
  best_e1rm numeric,
  best_reps numeric,
  best_seconds numeric,
  volume numeric,
  sets integer
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    w.id as workout_id,
    coalesce(w.completed_at, w.started_at) as performed_at,
    max(s.weight) as best_weight,
    max(
      case
        when s.reps between 1 and 12 and s.weight is not null
        then s.weight * (1 + s.reps / 30.0)
      end
    ) as best_e1rm,
    max(s.reps)::numeric as best_reps,
    max(s.seconds)::numeric as best_seconds,
    coalesce(sum(s.weight * s.reps), 0) as volume,
    count(*)::integer as sets
  from public.workout_exercises we
  join public.workouts w on w.id = we.workout_id
  join public.workout_sets s on s.workout_exercise_id = we.id
  where we.exercise_id = p_exercise_id
    and w.status = 'completed'
    and s.completed_at is not null
    and not s.is_warmup
  group by w.id, w.completed_at, w.started_at
  order by performed_at
$$;

grant execute on function public.get_exercise_history(uuid) to authenticated;

-- The exercises there is anything to show, so choosing one does not mean browsing 873 of them
-- to find the handful with history.
create function public.list_trained_exercises()
returns table (
  exercise_id uuid,
  exercise_name text,
  tracking_format public.tracking_format,
  sessions integer,
  last_performed_at timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    we.exercise_id,
    -- The exercise's own name, not the snapshot: this is a list of things to look at now, and
    -- a renamed exercise should read by its current name. max() picks one for the group.
    max(e.name) as exercise_name,
    max(e.tracking_format) as tracking_format,
    count(distinct w.id)::integer as sessions,
    max(coalesce(w.completed_at, w.started_at)) as last_performed_at
  from public.workout_exercises we
  join public.workouts w on w.id = we.workout_id
  join public.workout_sets s on s.workout_exercise_id = we.id
  join public.exercises e on e.id = we.exercise_id
  where w.status = 'completed'
    and s.completed_at is not null
    and not s.is_warmup
  group by we.exercise_id
  order by last_performed_at desc
$$;

grant execute on function public.list_trained_exercises() to authenticated;
