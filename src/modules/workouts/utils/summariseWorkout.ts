import type { WorkoutDetail } from '../api/types'

export type WorkoutSummary = {
  /** Null when the workout has no end yet, which is what an active one is. */
  durationSeconds: number | null
  setsDone: number
  /** Exercises with at least one set done, not everything the routine planned. */
  exercisesDone: number
  /** Weight moved, in whatever unit the sets were logged in. */
  volume: number
  reps: number
}

/**
 * What a finished workout amounted to.
 *
 * Only completed sets count. A workout copied from a routine starts with every set present and
 * none of them done, so counting planned sets would credit work nobody did.
 *
 * Warm-ups are left out of volume and reps, matching how last-time performance reads them: they
 * are how you got to the working sets, and including them makes a heavy day look like a light
 * one with more tonnage.
 */
export function summariseWorkout(workout: WorkoutDetail): WorkoutSummary {
  let setsDone = 0
  let exercisesDone = 0
  let volume = 0
  let reps = 0

  for (const exercise of workout.workout_exercises) {
    let anyDone = false

    for (const set of exercise.workout_sets) {
      if (!set.completed_at) continue

      setsDone += 1
      anyDone = true
      if (set.is_warmup) continue

      reps += set.reps ?? 0
      volume += (set.weight ?? 0) * (set.reps ?? 0)
    }

    if (anyDone) exercisesDone += 1
  }

  return {
    durationSeconds: durationOf(workout),
    setsDone,
    exercisesDone,
    volume: Math.round(volume * 10) / 10,
    reps,
  }
}

function durationOf(workout: WorkoutDetail): number | null {
  if (!workout.completed_at || !workout.started_at) return null

  const seconds = (Date.parse(workout.completed_at) - Date.parse(workout.started_at)) / 1000
  if (Number.isNaN(seconds)) return null

  return Math.max(0, Math.round(seconds))
}
