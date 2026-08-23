import type { WorkoutDetail } from '../api/types'

export type RestCandidate = {
  setId: string
  label: string
  /** When the set was completed, in epoch millis. */
  completedAt: number
  /** The exercise's planned rest, in seconds. */
  total: number
}

/**
 * The set whose rest applies right now: the most recently completed one that has a rest to take.
 *
 * Deliberately knows nothing about the clock, so it stays a fact about the workout rather than
 * a snapshot of a moment -- the hook decides what is still running.
 */
export function restCandidate(workout: WorkoutDetail | null | undefined): RestCandidate | null {
  if (!workout) return null

  let latest: RestCandidate | null = null

  for (const exercise of workout.workout_exercises) {
    const total = exercise.rest_seconds
    if (!total || total <= 0) continue

    for (const set of exercise.workout_sets) {
      if (!set.completed_at) continue

      const completedAt = Date.parse(set.completed_at)
      if (Number.isNaN(completedAt)) continue

      // Finishing a set restarts the rest, even if an earlier exercise had a longer one running.
      if (!latest || completedAt > latest.completedAt) {
        latest = { setId: set.id, label: exercise.exercise_name, completedAt, total }
      }
    }
  }

  return latest
}
