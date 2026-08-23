import { describe, expect, it } from 'vitest'
import type { PerformedSet } from '../api/actions/fetchLastPerformance'
import { formatPerformance } from './formatPerformance'

const set = (over: Partial<PerformedSet> = {}): PerformedSet => ({
  weight: null,
  reps: null,
  seconds: null,
  is_warmup: false,
  ...over,
})

describe('formatPerformance', () => {
  it('reads set by set, which is what the brief asks for over an average', () => {
    expect(
      formatPerformance(
        [
          set({ reps: 10, weight: 60 }),
          set({ reps: 9, weight: 60 }),
          set({ reps: 10, weight: 55 }),
        ],
        'weight_reps',
      ),
    ).toBe('10 × 60, 9 × 60, 10 × 55')
  })

  it('leaves warm-ups out, so working sets are not pushed off the line', () => {
    expect(
      formatPerformance(
        [set({ reps: 10, weight: 20, is_warmup: true }), set({ reps: 8, weight: 60 })],
        'weight_reps',
      ),
    ).toBe('8 × 60')
  })

  it('trims trailing zeros', () => {
    expect(formatPerformance([set({ reps: 8, weight: 62.5 })], 'weight_reps')).toBe('8 × 62.5')
  })

  it('shows reps alone for bodyweight work', () => {
    expect(formatPerformance([set({ reps: 12 }), set({ reps: 10 })], 'reps')).toBe('12, 10')
  })

  it('shows seconds for timed work', () => {
    expect(formatPerformance([set({ seconds: 45 }), set({ seconds: 40 })], 'time')).toBe('45s, 40s')
  })

  it('returns null when every set was a warm-up, since there is nothing to compare', () => {
    expect(
      formatPerformance([set({ reps: 10, weight: 20, is_warmup: true })], 'weight_reps'),
    ).toBeNull()
  })

  it('returns null for an empty performance', () => {
    expect(formatPerformance([], 'weight_reps')).toBeNull()
  })

  it('skips sets with nothing recorded rather than printing blanks', () => {
    expect(formatPerformance([set(), set({ reps: 8, weight: 60 })], 'weight_reps')).toBe('8 × 60')
  })
})
