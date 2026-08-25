import { supabase } from '@/core/api/supabase'
import type { WorkoutExercise } from '../types'
import type { PickedExercise } from './addWorkoutExercise'

/**
 * Swaps which exercise a slot in the workout is for -- the rack was taken, the machine is
 * broken -- keeping its place in the order and how many sets it plans.
 *
 * The planned numbers are cleared. A weight is a property of a movement, not of a slot: 60kg on
 * a barbell bench is not 60kg of dumbbell press, and carrying it over would prefill a target
 * nobody chose. The last-time line fills in from the new exercise's own history instead.
 *
 * Only ever called for an exercise with nothing logged against it. A completed set is the
 * record of work that was done, and changing which exercise it belongs to would file that work
 * under a movement that never happened -- so the page offers this only while it is still a plan.
 */
export async function substituteWorkoutExercise({
  workoutExerciseId,
  exercise,
}: {
  workoutExerciseId: string
  exercise: PickedExercise
}) {
  const { error } = await supabase
    .from('workout_exercises')
    .update({
      exercise_id: exercise.id,
      exercise_name: exercise.name,
      tracking_format: exercise.tracking_format as WorkoutExercise['tracking_format'],
    })
    .eq('id', workoutExerciseId)
  if (error) throw error

  const { error: setsError } = await supabase
    .from('workout_sets')
    .update({
      weight: null,
      reps: null,
      seconds: null,
      // The rest follows the new movement, for the same reason the weight does not follow the
      // old one: it was a decision about a different exercise.
      rest_seconds: exercise.default_rest_seconds,
    })
    .eq('workout_exercise_id', workoutExerciseId)
  if (setsError) throw setsError
}
