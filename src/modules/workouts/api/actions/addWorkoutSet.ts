import { v7 as uuidv7 } from 'uuid'
import { supabase } from '@/core/api/supabase'
import type { WorkoutSet } from '../types'

/**
 * Copies the last set's numbers rather than starting blank. Another set of the same exercise
 * is usually the same weight for the same reps, so the reader confirms instead of retyping --
 * and where it differs they were going to edit it anyway.
 *
 * The id is generated here so a retry cannot produce two sets, the same reason starting a
 * workout does it.
 */
export async function addWorkoutSet({
  workoutExerciseId,
  position,
  seed,
}: {
  workoutExerciseId: string
  position: number
  seed?: Pick<WorkoutSet, 'weight' | 'reps' | 'seconds'>
}) {
  const id = uuidv7()

  const { error } = await supabase.from('workout_sets').insert({
    id,
    workout_exercise_id: workoutExerciseId,
    position,
    weight: seed?.weight ?? null,
    reps: seed?.reps ?? null,
    seconds: seed?.seconds ?? null,
  })
  if (error) throw error

  return id
}
