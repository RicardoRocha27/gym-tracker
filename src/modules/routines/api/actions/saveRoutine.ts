import { supabase } from '@/core/api/supabase'
import type { RoutineDraft } from '../../schemas'

/**
 * One RPC, one transaction. The draft carries a client-side uid for React keys, plus the
 * exercise name and tracking format for the builder's own display; all three belong to the
 * browser or to the exercise row, and are stripped here rather than sent and ignored.
 *
 * Positions are not sent at all -- the function numbers them from array order.
 */
export async function saveRoutine(draft: RoutineDraft, id?: string) {
  const payload = {
    id: id ?? null,
    name: draft.name,
    description: draft.description,
    target_day: draft.target_day,
    exercises: draft.exercises.map((exercise) => ({
      exercise_id: exercise.exercise_id,
      rest_seconds: exercise.rest_seconds,
      notes: exercise.notes,
      sets: exercise.sets.map((set) => ({
        target_reps: set.target_reps,
        target_weight: set.target_weight,
        target_seconds: set.target_seconds,
        is_warmup: set.is_warmup,
      })),
    })),
  }

  const { data, error } = await supabase.rpc('save_routine', { payload })
  if (error) throw error
  return data as string
}
