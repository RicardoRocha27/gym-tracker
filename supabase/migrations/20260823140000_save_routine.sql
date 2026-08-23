-- Saving a routine replaces its exercises and sets. Done as separate requests, a failure
-- between the delete and the insert would leave the routine empty -- the user's plan gone
-- with nothing to recover. One function means one transaction: it either replaces the
-- contents or changes nothing.
--
-- security invoker, so every statement is still checked against the same policies the client
-- would hit directly. The function is a transaction boundary, not a way around RLS.
--
-- Positions are assigned from array order here rather than sent by the client, which keeps
-- position bookkeeping out of the browser entirely.

create function public.save_routine(payload jsonb)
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

    -- Null means RLS filtered the row out, so it is not this user's routine. insufficient
    -- privilege rather than no-data: PostgREST turns it into a 403, which says "not yours"
    -- instead of the 500 a generic raise would produce.
    if v_routine_id is null then
      raise exception 'routine not found or not yours' using errcode = 'insufficient_privilege';
    end if;

    delete from public.routine_exercises where routine_id = v_routine_id;
  end if;

  for v_exercise in select value from jsonb_array_elements(coalesce(payload -> 'exercises', '[]'::jsonb))
  loop
    v_exercise_position := v_exercise_position + 1;

    insert into public.routine_exercises (routine_id, exercise_id, position, notes, rest_seconds)
    values (
      v_routine_id,
      (v_exercise ->> 'exercise_id')::uuid,
      v_exercise_position,
      nullif(v_exercise ->> 'notes', ''),
      (v_exercise ->> 'rest_seconds')::integer
    )
    returning id into v_routine_exercise_id;

    v_set_position := 0;

    for v_set in select value from jsonb_array_elements(coalesce(v_exercise -> 'sets', '[]'::jsonb))
    loop
      v_set_position := v_set_position + 1;

      insert into public.routine_sets (
        routine_exercise_id, position, target_reps, target_weight, target_seconds, is_warmup
      )
      values (
        v_routine_exercise_id,
        v_set_position,
        (v_set ->> 'target_reps')::smallint,
        (v_set ->> 'target_weight')::numeric,
        (v_set ->> 'target_seconds')::integer,
        coalesce((v_set ->> 'is_warmup')::boolean, false)
      );
    end loop;
  end loop;

  return v_routine_id;
end;
$$;

grant execute on function public.save_routine(jsonb) to authenticated;
