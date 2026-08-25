import type { RoutineDetail } from '../api/types'
import type { RoutineDraft } from '../schemas'

/**
 * A saved routine as an editable draft. Shared by the builder and by duplicating, which is
 * the same conversion -- one reads it to edit, the other to save a copy.
 *
 * Saved rows already have identity, so their own ids become the draft's React keys rather
 * than fresh uuids.
 */
export function routineToDraft(routine: RoutineDetail): RoutineDraft {
  return {
    name: routine.name,
    description: routine.description ?? '',
    target_day: routine.target_day,
    exercises: routine.routine_exercises.map((entry) => ({
      uid: entry.id,
      exercise_id: entry.exercise_id,
      name: entry.exercise?.name ?? '',
      tracking_format: entry.exercise?.tracking_format ?? 'weight_reps',
      notes: entry.notes ?? '',
      sets: entry.routine_sets.map((set) => ({
        uid: set.id,
        target_reps: set.target_reps,
        // numeric arrives as a string from PostgREST, which would make the input non-numeric.
        target_weight: set.target_weight === null ? null : Number(set.target_weight),
        target_seconds: set.target_seconds,
        is_warmup: set.is_warmup,
        rest_seconds: set.rest_seconds,
      })),
    })),
  }
}
