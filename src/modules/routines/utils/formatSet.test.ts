import { describe, expect, it } from 'vitest'
import { formatSet } from './formatSet'

const set = (over: Record<string, unknown> = {}) =>
  ({
    target_reps: null,
    target_weight: null,
    target_seconds: null,
    ...over,
  }) as Parameters<typeof formatSet>[0]

describe('formatSet', () => {
  it('shows reps and weight for loaded work', () => {
    expect(formatSet(set({ target_reps: 8, target_weight: 60 }), 'weight_reps')).toBe('8 × 60')
  })

  it('trims trailing zeros, which are noise in a plan', () => {
    expect(formatSet(set({ target_reps: 8, target_weight: '62.50' }), 'weight_reps')).toBe(
      '8 × 62.5',
    )
    expect(formatSet(set({ target_reps: 8, target_weight: '60.00' }), 'weight_reps')).toBe('8 × 60')
  })

  it('shows reps alone for bodyweight work', () => {
    expect(formatSet(set({ target_reps: 12 }), 'reps')).toBe('12')
  })

  it('shows seconds for timed work, ignoring a stray weight', () => {
    expect(formatSet(set({ target_seconds: 45, target_weight: 10 }), 'time')).toBe('45s')
  })

  it('falls back to reps alone when a loaded set has no weight yet', () => {
    expect(formatSet(set({ target_reps: 8 }), 'weight_reps')).toBe('8')
  })

  it('shows the weight alone when reps are not planned', () => {
    expect(formatSet(set({ target_weight: 60 }), 'weight_reps')).toBe('60')
  })

  it('returns null when nothing is planned, so the caller can show a dash', () => {
    expect(formatSet(set(), 'weight_reps')).toBeNull()
    expect(formatSet(set(), 'time')).toBeNull()
  })
})
