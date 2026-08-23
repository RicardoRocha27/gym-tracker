import type { WorkoutDetail } from '../api/types'

/**
 * PostgREST does not order embedded rows, so exercises and their sets are sorted here -- by
 * position with created_at as the tiebreaker, matching how routines read. Without this the
 * live screen could show set 3 above set 1.
 */
export function sortWorkout<T extends WorkoutDetail>(workout: T): T {
  const byPosition = <T extends { position: number; created_at: string }>(a: T, b: T) =>
    a.position - b.position || a.created_at.localeCompare(b.created_at)

  return {
    ...workout,
    workout_exercises: [...workout.workout_exercises].sort(byPosition).map((exercise) => ({
      ...exercise,
      workout_sets: [...exercise.workout_sets].sort(byPosition),
    })),
  }
}
