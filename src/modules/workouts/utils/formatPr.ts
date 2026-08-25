import { formatDuration } from '@/lib/formatDuration'
import type { PrKind } from '../api/actions/fetchWorkoutPrs'

/** Rounded to one decimal: plates come in halves, and an estimate to four places is false. */
const round = (value: number) => Math.round(value * 10) / 10

/**
 * The i18n key and values for a record, so the copy for each kind lives in the message files
 * rather than in a chain of conditionals.
 */
export function formatPr(kind: PrKind, value: number, previousBest: number) {
  if (kind === 'seconds') {
    return {
      key: 'prSeconds' as const,
      values: { value: formatDuration(value), previous: formatDuration(previousBest) },
    }
  }

  if (kind === 'reps') {
    return {
      key: 'prReps' as const,
      values: { value: round(value), previous: round(previousBest) },
    }
  }

  return {
    key: kind === 'weight' ? ('prWeight' as const) : ('prE1rm' as const),
    values: { value: round(value), previous: round(previousBest) },
  }
}
