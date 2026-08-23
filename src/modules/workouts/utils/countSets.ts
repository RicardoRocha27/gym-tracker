import type { WorkoutDetail } from '../api/types'

/**
 * How much of the workout is done. Counts rows with completed_at, because a set exists as soon
 * as it is planned -- a workout copied from a routine starts with every set present and none
 * of them done.
 */
export function countSets(workout: WorkoutDetail) {
  const sets = workout.workout_exercises.flatMap((exercise) => exercise.workout_sets)

  return {
    total: sets.length,
    done: sets.filter((set) => set.completed_at !== null).length,
  }
}
