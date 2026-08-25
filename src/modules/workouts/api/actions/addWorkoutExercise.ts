import { v7 as uuidv7 } from 'uuid'
import { supabase } from '@/core/api/supabase'
import type { WorkoutExercise } from '../types'

/** What the exercise library hands over. Named here so neither slice imports the other. */
export type PickedExercise = {
  id: string
  name: string
  tracking_format: string
  default_rest_seconds: number
}

/**
 * Adds an exercise to a workout already in progress -- the machine was taken, or there was
 * time for one more thing.
 *
 * Name and format are snapshotted the same way starting a workout snapshots them: what the
 * session ran with should not change when the exercise row does. The rest goes on the set,
 * seeded from the exercise's default.
 *
 * The set is a second statement rather than part of a transaction. If it is the one that
 * fails, the exercise arrives with no sets, which the card already renders with its add-set
 * button -- a worse outcome would be a transaction boundary that only this one write needs.
 */
export async function addWorkoutExercise({
  workoutId,
  exercise,
  position,
}: {
  workoutId: string
  exercise: PickedExercise
  position: number
}) {
  const id = uuidv7()

  const { error } = await supabase.from('workout_exercises').insert({
    id,
    workout_id: workoutId,
    exercise_id: exercise.id,
    exercise_name: exercise.name,
    tracking_format: exercise.tracking_format as WorkoutExercise['tracking_format'],
    position,
  })
  if (error) throw error

  const { error: setError } = await supabase.from('workout_sets').insert({
    id: uuidv7(),
    workout_exercise_id: id,
    position: 1,
    // Rest belongs to the set, and the exercise's own default is what to start it at.
    rest_seconds: exercise.default_rest_seconds,
  })
  if (setError) throw setError

  return id
}
