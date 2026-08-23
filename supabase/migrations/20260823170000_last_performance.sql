-- What the reader lifted last time, for every exercise in the workout they are doing now.
--
-- One function rather than a query per exercise. The brief wants this beside today's inputs,
-- which means it is fetched at the moment the screen opens -- a request per exercise would be
-- ten requests on gym wifi.
--
-- The rule, in the brief's words: the latest completed instance of the same routine, and if
-- there is none, the latest completed performance of that exercise. Never an abandoned
-- workout, and never the one in progress.
--
-- Set-by-set, not an average. "60 x 10, 60 x 9, 55 x 10" is the useful answer; "58.3 kg" is
-- not.
--
-- security invoker, so RLS scopes every table read here to the caller's own workouts.

create function public.get_last_performance(p_workout_id uuid)
returns table (exercise_id uuid, performed_at timestamptz, sets jsonb)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    target.exercise_id,
    previous.performed_at,
    previous.sets
  from (
    select distinct we.exercise_id
    from public.workout_exercises we
    where we.workout_id = p_workout_id
      and we.exercise_id is not null
  ) as target
  cross join lateral (
    select
      w.completed_at as performed_at,
      jsonb_agg(
        jsonb_build_object(
          'weight', s.weight,
          'reps', s.reps,
          'seconds', s.seconds,
          'is_warmup', s.is_warmup
        )
        order by s.position, s.created_at
      ) as sets
    from public.workout_exercises we
    join public.workouts w on w.id = we.workout_id
    join public.workout_sets s on s.workout_exercise_id = we.id
    where we.exercise_id = target.exercise_id
      and w.status = 'completed'
      and w.id <> p_workout_id
      -- Only sets that were actually done. A planned set nobody performed is not a
      -- performance, and showing it as one would misreport what happened.
      and s.completed_at is not null
    group by w.id, w.completed_at, w.routine_id
    order by
      -- Same routine first, so a push day compares against the last push day rather than
      -- whichever session happened to touch this exercise most recently.
      (
        w.routine_id is not distinct from
        (select routine_id from public.workouts where id = p_workout_id)
      ) desc,
      w.completed_at desc
    limit 1
  ) as previous
$$;

grant execute on function public.get_last_performance(uuid) to authenticated;
