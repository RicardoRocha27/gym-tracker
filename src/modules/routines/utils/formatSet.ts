import type { RoutineSet } from '../api/types'
import { setInputsFor } from './setInputs'

/**
 * A planned set as one short string: "8 × 60", "12", "45s". Returns null when nothing is
 * planned, so a set with no targets renders as a dash rather than an empty gap.
 *
 * Weight carries no unit here. The unit is a profile preference and core/prefs does not exist
 * yet, so appending "kg" would be a guess printed as fact -- the caller adds it once there is
 * something true to add.
 */
export function formatSet(
  set: Pick<RoutineSet, 'target_reps' | 'target_weight' | 'target_seconds'>,
  trackingFormat: string,
): string | null {
  const inputs = setInputsFor(trackingFormat)
  const reps = set.target_reps
  const weight = set.target_weight === null ? null : Number(set.target_weight)
  const seconds = set.target_seconds

  if (inputs.seconds) return seconds === null ? null : `${seconds}s`

  if (inputs.weight && reps !== null && weight !== null) return `${reps} × ${trim(weight)}`
  if (reps !== null) return `${reps}`
  if (inputs.weight && weight !== null) return trim(weight)

  return null
}

/** 62.50 reads as 62.5, and 60.00 as 60 -- trailing zeros are noise in a plan. */
function trim(weight: number) {
  return String(Number(weight.toFixed(2)))
}
