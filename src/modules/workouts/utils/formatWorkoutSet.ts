import type { WorkoutSet } from '../api/types'

/**
 * A set as one short string. Separate from the routines formatter on purpose: a logged set
 * carries what was actually done, and will grow RPE and distance that a plan has no notion of.
 * Sharing one formatter would mean one of the two carrying fields it never uses.
 */
export function formatWorkoutSet(
  set: Pick<WorkoutSet, 'weight' | 'reps' | 'seconds'>,
  trackingFormat: string,
): string | null {
  const weight = set.weight === null ? null : Number(set.weight)
  const reps = set.reps
  const seconds = set.seconds

  if (trackingFormat === 'time' || trackingFormat === 'distance_time') {
    return seconds === null ? null : `${seconds}s`
  }

  if (reps !== null && weight !== null) return `${reps} × ${trim(weight)}`
  if (reps !== null) return `${reps}`
  if (weight !== null) return trim(weight)

  return null
}

function trim(weight: number) {
  return String(Number(weight.toFixed(2)))
}
