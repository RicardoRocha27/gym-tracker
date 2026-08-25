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

  // Nullable total while searching: a set that plans no rest still has to win the search,
  // because it is what ends the rest before it.
  let latest: (Omit<RestCandidate, 'total'> & { total: number | null }) | null = null

  for (const exercise of workout.workout_exercises) {
    for (const set of exercise.workout_sets) {
      if (!set.completed_at) continue

      const completedAt = Date.parse(set.completed_at)
      if (Number.isNaN(completedAt)) continue

      // Finishing a set restarts the rest, even if an earlier exercise had a longer one running.
      if (!latest || completedAt > latest.completedAt) {
        latest = {
          setId: set.id,
          label: exercise.exercise_name,
          completedAt,
          // The set's own rest, which is the only place it lives.
          total: set.rest_seconds,
        }
      }
    }
  }

  // Read off the set that was completed last, not the last one that happened to plan a rest.
  // Ticking a set that rests for nothing ends the rest, and searching past it would leave the
  // previous set's countdown running after the reader had moved on.
  if (!latest?.total || latest.total <= 0) return null

  return { ...latest, total: latest.total }
}
