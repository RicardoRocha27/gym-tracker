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
      workout_sets: e.sets.map((s) => ({ id: s.id, completed_at: s.done, rest_seconds: e.rest })),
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

describe('rest that differs by set', () => {
  const withSets = (sets: { id: string; done: string | null; rest: number | null }[]) =>
    ({
      id: 'w1',
      workout_exercises: [
        {
          id: 'e1',
          exercise_name: 'Squat',
          workout_sets: sets.map((set) => ({
            id: set.id,
            completed_at: set.done,
            rest_seconds: set.rest,
          })),
        },
      ],
    }) as unknown as WorkoutDetail

  it('takes the rest of the set that was completed, not the exercise', () => {
    // The heavy top set rests three minutes where the ones before it rested ninety seconds.
    expect(
      restCandidate(
        withSets([
          { id: 's1', done: '2026-08-23T10:00:00Z', rest: 90 },
          { id: 's2', done: '2026-08-23T10:05:00Z', rest: 180 },
        ]),
      ),
    ).toMatchObject({ setId: 's2', total: 180 })
  })

  it('rests nothing after a set that plans none, even if others do', () => {
    expect(
      restCandidate(
        withSets([
          { id: 's1', done: '2026-08-23T10:00:00Z', rest: 90 },
          { id: 's2', done: '2026-08-23T10:05:00Z', rest: null },
        ]),
      ),
    ).toBeNull()
  })

  it('still finds an earlier set that does rest, when the last one does not', () => {
    // Nothing is running after the final set, but a rest partway through is still the latest
    // one that counts.
    expect(
      restCandidate(
        withSets([
          { id: 's1', done: '2026-08-23T10:00:00Z', rest: 120 },
          { id: 's2', done: null, rest: null },
        ]),
      ),
    ).toMatchObject({ setId: 's1', total: 120 })
  })
})
