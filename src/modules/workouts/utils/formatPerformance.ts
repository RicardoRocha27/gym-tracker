import type { PerformedSet } from '../api/actions/fetchLastPerformance'

/**
 * The whole performance as one line: "60 × 10, 60 × 9, 55 × 10". Set by set, because the brief
 * is explicit that the actual record is what helps and an average is not -- knowing the third
 * set dropped to 55 is the information.
 *
 * Warm-ups are left out. What matters is what was worked up to, and including them would push
 * the working sets off the end of the line.
 */
export function formatPerformance(sets: PerformedSet[], trackingFormat: string): string | null {
  const working = sets.filter((set) => !set.is_warmup)
  if (working.length === 0) return null

  const timed = trackingFormat === 'time' || trackingFormat === 'distance_time'

  const parts = working
    .map((set) => (timed ? formatSeconds(set) : formatReps(set)))
    .filter((part): part is string => part !== null)

  return parts.length > 0 ? parts.join(', ') : null
}

function formatSeconds(set: PerformedSet) {
  return set.seconds === null ? null : `${set.seconds}s`
}

function formatReps(set: PerformedSet) {
  const weight = set.weight === null ? null : trim(Number(set.weight))
  if (set.reps === null) return weight
  return weight === null ? `${set.reps}` : `${set.reps} × ${weight}`
}

/** 62.50 reads as 62.5 -- trailing zeros are noise in a glance-value. */
function trim(weight: number) {
  return String(Number(weight.toFixed(2)))
}
