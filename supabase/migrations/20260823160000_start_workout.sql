-- Starting a workout copies a routine's plan into workout rows. Over separate requests, a
-- failure partway would leave a workout holding some of its exercises and no way to tell that
-- from a genuinely short session. One function is one transaction.
--
-- The workout id comes from the client so a retry is recognisable. That is checked first,
-- before anything else: a request that timed out after the write landed must return the same
-- workout rather than "one is already in progress", which is what would happen if the active
-- check ran first.
--
-- Planned targets are copied onto the sets. The plan prefills what the reader confirms or
-- adjusts, and completed_at stays null until they mark it done.

create function public.start_workout(p_workout_id uuid, p_routine_id uuid default null)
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

  -- RLS scopes this, so a routine belonging to someone else simply is not found.
  select name into v_routine_name from public.routines where id = p_routine_id;

  if v_routine_name is null then
    raise exception 'routine not found or not yours' using errcode = 'insufficient_privilege';
  end if;

  insert into public.workouts (id, user_id, routine_id, routine_name, status)
  values (p_workout_id, auth.uid(), p_routine_id, v_routine_name, 'active');

  for v_exercise in
    select re.id, re.exercise_id, re.notes, e.name, e.tracking_format
    from public.routine_exercises re
    join public.exercises e on e.id = re.exercise_id
    where re.routine_id = p_routine_id
    order by re.position, re.created_at
  loop
    v_position := v_position + 1;

    insert into public.workout_exercises (
      workout_id, exercise_id, exercise_name, tracking_format, position, notes
    )
    values (
      p_workout_id,
      v_exercise.exercise_id,
      v_exercise.name,
      v_exercise.tracking_format,
      v_position,
      v_exercise.notes
    )
    returning id into v_workout_exercise_id;

    -- Numbered from the routine's own order, so gaps in a template do not carry over.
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

grant execute on function public.start_workout(uuid, uuid) to authenticated;
