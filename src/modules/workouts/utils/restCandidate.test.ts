import { describe, expect, it } from 'vitest'
import type { WorkoutDetail } from '../api/types'
import { restCandidate } from './restCandidate'

const workout = (
  exercises: { name: string; rest: number | null; sets: { id: string; done: string | null }[] }[],
) =>
  ({
    id: 'w1',
    workout_exercises: exercises.map((e, i) => ({
      id: `e${i}`,
      exercise_name: e.name,
      rest_seconds: e.rest,
      workout_sets: e.sets.map((s) => ({ id: s.id, completed_at: s.done })),
    })),
  }) as unknown as WorkoutDetail

describe('restCandidate', () => {
  it('reads the rest off the completed set, so nothing has to be remembered elsewhere', () => {
    expect(
      restCandidate(
        workout([{ name: 'Bench', rest: 90, sets: [{ id: 's1', done: '2026-08-23T10:00:00Z' }] }]),
      ),
    ).toEqual({
      setId: 's1',
      label: 'Bench',
      completedAt: Date.parse('2026-08-23T10:00:00Z'),
      total: 90,
    })
  })

  it('follows the most recent completion, across exercises', () => {
    expect(
      restCandidate(
        workout([
          { name: 'Bench', rest: 300, sets: [{ id: 's1', done: '2026-08-23T10:00:00Z' }] },
          { name: 'Row', rest: 90, sets: [{ id: 's2', done: '2026-08-23T10:02:00Z' }] },
        ]),
      ),
    ).toMatchObject({ setId: 's2', label: 'Row' })
  })

  it('ignores sets that were never completed', () => {
    expect(
      restCandidate(workout([{ name: 'Bench', rest: 90, sets: [{ id: 's1', done: null }] }])),
    ).toBeNull()
  })

  it('ignores exercises with no planned rest rather than inventing one', () => {
    expect(
      restCandidate(
        workout([
          { name: 'Bench', rest: null, sets: [{ id: 's1', done: '2026-08-23T10:00:00Z' }] },
        ]),
      ),
    ).toBeNull()
  })

  it('skips an unparseable timestamp instead of returning NaN', () => {
    expect(
      restCandidate(workout([{ name: 'Bench', rest: 90, sets: [{ id: 's1', done: 'nope' }] }])),
    ).toBeNull()
  })

  it('finds nothing in an empty workout, or before one has loaded', () => {
    expect(restCandidate(workout([]))).toBeNull()
    expect(restCandidate(undefined)).toBeNull()
    expect(restCandidate(null)).toBeNull()
  })
})
