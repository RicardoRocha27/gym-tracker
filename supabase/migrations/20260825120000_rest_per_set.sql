-- Rest belongs to a set, not to an exercise. The heavy third set of a lift wants longer than
-- the first, and a single number on the exercise cannot say so.
--
-- Moved rather than layered. A set-level rest with an exercise-level fallback would mean every
-- read is a coalesce and "what is this set's rest" has two answers -- the same ambiguity that
-- made a +30 button impossible to reason about. One column, one answer.
--
-- exercises.default_rest_seconds stays. It is the seed for a newly added set, not a fallback
-- anything reads at rest time.

alter table public.routine_sets
  add column rest_seconds integer check (rest_seconds between 0 and 1800);

alter table public.workout_sets
  add column rest_seconds integer check (rest_seconds between 0 and 1800);

comment on column public.routine_sets.rest_seconds is
  'Rest planned after this set. Null means none.';
comment on column public.workout_sets.rest_seconds is
  'Rest after this set, copied from the routine when the workout started. Null means none.';

-- Every set inherits what its exercise planned, so nothing anyone entered is lost. A null stays
-- null: an exercise with no planned rest had none, and this is not the place to invent one.
update public.routine_sets rs
set rest_seconds = re.rest_seconds
from public.routine_exercises re
where re.id = rs.routine_exercise_id;

update public.workout_sets s
set rest_seconds = we.rest_seconds
from public.workout_exercises we
where we.id = s.workout_exercise_id;

alter table public.routine_exercises drop column rest_seconds;
alter table public.workout_exercises drop column rest_seconds;

-- save_routine, with rest moved into each set of the payload.
create or replace function public.save_routine(payload jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_routine_id uuid := nullif(payload ->> 'id', '')::uuid;
  v_exercise jsonb;
  v_routine_exercise_id uuid;
  v_set jsonb;
  v_exercise_position integer := 0;
  v_set_position integer;
begin
  if v_routine_id is null then
    insert into public.routines (user_id, name, description, target_day)
    values (
      auth.uid(),
      payload ->> 'name',
      nullif(payload ->> 'description', ''),
      (payload ->> 'target_day')::smallint
    )
    returning id into v_routine_id;
  else
    update public.routines
    set name = payload ->> 'name',
        description = nullif(payload ->> 'description', ''),
        target_day = (payload ->> 'target_day')::smallint
    where id = v_routine_id
    returning id into v_routine_id;

    if v_routine_id is null then
      raise exception 'routine not found or not yours' using errcode = 'insufficient_privilege';
    end if;

    delete from public.routine_exercises where routine_id = v_routine_id;
  end if;

  for v_exercise in select value from jsonb_array_elements(coalesce(payload -> 'exercises', '[]'::jsonb))
  loop
    v_exercise_position := v_exercise_position + 1;

    insert into public.routine_exercises (routine_id, exercise_id, position, notes)
    values (
      v_routine_id,
      (v_exercise ->> 'exercise_id')::uuid,
      v_exercise_position,
      nullif(v_exercise ->> 'notes', '')
    )
    returning id into v_routine_exercise_id;

    v_set_position := 0;

    for v_set in select value from jsonb_array_elements(coalesce(v_exercise -> 'sets', '[]'::jsonb))
    loop
      v_set_position := v_set_position + 1;

      insert into public.routine_sets (
        routine_exercise_id, position, target_reps, target_weight, target_seconds, is_warmup,
        rest_seconds
      )
      values (
        v_routine_exercise_id,
        v_set_position,
        (v_set ->> 'target_reps')::smallint,
        (v_set ->> 'target_weight')::numeric,
        (v_set ->> 'target_seconds')::integer,
        coalesce((v_set ->> 'is_warmup')::boolean, false),
        (v_set ->> 'rest_seconds')::integer
      );
    end loop;
  end loop;

  return v_routine_id;
end;
$$;

-- start_workout, copying each set's own rest rather than one number for the exercise.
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

    insert into public.workout_sets (
      workout_exercise_id, position, weight, reps, seconds, is_warmup, rest_seconds
    )
    select
      v_workout_exercise_id,
      row_number() over (order by rs.position, rs.created_at),
      rs.target_weight,
      rs.target_reps,
      rs.target_seconds,
      rs.is_warmup,
      rs.rest_seconds
    from public.routine_sets rs
    where rs.routine_exercise_id = v_exercise.id;
  end loop;

  return p_workout_id;
end;
$$;
