import { describe, expect, it } from 'vitest'
import type { WorkoutDetail } from '../api/types'
import { countSets } from './countSets'

const workout = (sets: { completed_at: string | null }[][]) =>
  ({
    id: 'w1',
    workout_exercises: sets.map((workout_sets, i) => ({ id: `e${i}`, workout_sets })),
  }) as unknown as WorkoutDetail

describe('countSets', () => {
  it('counts planned sets as total and completed ones as done', () => {
    const counts = countSets(
      workout([[{ completed_at: '2026-01-01' }, { completed_at: null }], [{ completed_at: null }]]),
    )
    expect(counts).toEqual({ total: 3, done: 1 })
  })

  it('starts at none done, since a copied routine plans every set and does none', () => {
    expect(countSets(workout([[{ completed_at: null }, { completed_at: null }]]))).toEqual({
      total: 2,
      done: 0,
    })
  })

  it('counts across exercises, not per exercise', () => {
    expect(
      countSets(workout([[{ completed_at: '2026-01-01' }], [{ completed_at: '2026-01-01' }]])),
    ).toEqual({ total: 2, done: 2 })
  })

  it('handles a workout with nothing in it', () => {
    expect(countSets(workout([]))).toEqual({ total: 0, done: 0 })
  })
})
