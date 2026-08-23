-- A routine plans rest per exercise, but starting a workout was dropping it: the live screen
-- had no idea how long to rest, so the timer would have had to invent a number.
--
-- Copied onto the workout like the exercise name and tracking format, for the same reason --
-- what the session ran with should not change when the template does.

alter table public.workout_exercises
  add column rest_seconds integer check (rest_seconds between 0 and 1800);

comment on column public.workout_exercises.rest_seconds is
  'Planned rest, copied from the routine when the workout started. Null means no planned rest.';

create or replace function public.start_workout(p_workout_id uuid, p_routine_id uuid default null)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_routine_name text;
  v_exercise record;
  v_workout_exercise_id uuid;
  v_position integer := 0;
begin
  -- The retry case. Same id, same user, so the write already succeeded.
  if exists (
    select 1 from public.workouts
    where id = p_workout_id and user_id = auth.uid()
  ) then
    return p_workout_id;
  end if;

  if exists (
    select 1 from public.workouts
    where user_id = auth.uid() and status = 'active'
  ) then
    raise exception 'a workout is already in progress' using errcode = 'unique_violation';
  end if;

  if p_routine_id is null then
    insert into public.workouts (id, user_id, status)
    values (p_workout_id, auth.uid(), 'active');
    return p_workout_id;
  end if;

  select name into v_routine_name from public.routines where id = p_routine_id;

  if v_routine_name is null then
    raise exception 'routine not found or not yours' using errcode = 'insufficient_privilege';
  end if;

  insert into public.workouts (id, user_id, routine_id, routine_name, status)
  values (p_workout_id, auth.uid(), p_routine_id, v_routine_name, 'active');

  for v_exercise in
    select re.id, re.exercise_id, re.notes, re.rest_seconds, e.name, e.tracking_format
    from public.routine_exercises re
    join public.exercises e on e.id = re.exercise_id
    where re.routine_id = p_routine_id
    order by re.position, re.created_at
  loop
    v_position := v_position + 1;

    insert into public.workout_exercises (
      workout_id, exercise_id, exercise_name, tracking_format, position, notes, rest_seconds
    )
    values (
      p_workout_id,
      v_exercise.exercise_id,
      v_exercise.name,
      v_exercise.tracking_format,
      v_position,
      v_exercise.notes,
      -- Falls back to the exercise's own default when the routine did not say.
      coalesce(v_exercise.rest_seconds, (
        select default_rest_seconds from public.exercises where id = v_exercise.exercise_id
      ))
    )
    returning id into v_workout_exercise_id;

    insert into public.workout_sets (workout_exercise_id, position, weight, reps, seconds, is_warmup)
    select
      v_workout_exercise_id,
      row_number() over (order by rs.position, rs.created_at),
      rs.target_weight,
      rs.target_reps,
      rs.target_seconds,
      rs.is_warmup
    from public.routine_sets rs
    where rs.routine_exercise_id = v_exercise.id;
  end loop;

  return p_workout_id;
end;
$$;
