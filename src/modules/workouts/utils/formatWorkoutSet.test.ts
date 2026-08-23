import { describe, expect, it } from 'vitest'
import { formatWorkoutSet } from './formatWorkoutSet'

const set = (over: Record<string, unknown> = {}) =>
  ({ weight: null, reps: null, seconds: null, ...over }) as Parameters<typeof formatWorkoutSet>[0]

describe('formatWorkoutSet', () => {
  it('shows what was lifted', () => {
    expect(formatWorkoutSet(set({ reps: 8, weight: '60.00' }), 'weight_reps')).toBe('8 × 60')
  })

  it('trims trailing zeros', () => {
    expect(formatWorkoutSet(set({ reps: 8, weight: '62.50' }), 'weight_reps')).toBe('8 × 62.5')
  })

  it('shows reps alone for bodyweight work', () => {
    expect(formatWorkoutSet(set({ reps: 12 }), 'reps')).toBe('12')
  })

  it('shows seconds for timed work', () => {
    expect(formatWorkoutSet(set({ seconds: 45 }), 'time')).toBe('45s')
  })

  it('returns null when nothing was recorded, so the caller can show a dash', () => {
    expect(formatWorkoutSet(set(), 'weight_reps')).toBeNull()
  })
})
