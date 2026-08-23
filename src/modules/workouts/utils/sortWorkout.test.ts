import { describe, expect, it } from 'vitest'
import type { WorkoutDetail } from '../api/types'
import { sortWorkout } from './sortWorkout'

const workout = (exercises: unknown[]) =>
  ({ id: 'w1', workout_exercises: exercises }) as unknown as WorkoutDetail

const exercise = (id: string, position: number, created_at: string, sets: unknown[] = []) => ({
  id,
  position,
  created_at,
  workout_sets: sets,
})

describe('sortWorkout', () => {
  it('orders exercises by position, since PostgREST returns embedded rows unordered', () => {
    const sorted = sortWorkout(
      workout([exercise('b', 2, '2026-01-01'), exercise('a', 1, '2026-01-01')]),
    )
    expect(sorted.workout_exercises.map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('breaks a shared position with created_at rather than leaving it to chance', () => {
    const sorted = sortWorkout(
      workout([exercise('later', 1, '2026-02-01'), exercise('earlier', 1, '2026-01-01')]),
    )
    expect(sorted.workout_exercises.map((e) => e.id)).toEqual(['earlier', 'later'])
  })

  it('orders the sets under each exercise, so set 3 cannot show above set 1', () => {
    const sorted = sortWorkout(
      workout([
        exercise('a', 1, '2026-01-01', [
          { id: 's3', position: 3, created_at: '2026-01-01' },
          { id: 's1', position: 1, created_at: '2026-01-01' },
          { id: 's2', position: 2, created_at: '2026-01-01' },
        ]),
      ]),
    )
    expect(sorted.workout_exercises[0].workout_sets.map((s) => s.id)).toEqual(['s1', 's2', 's3'])
  })

  it('leaves an empty workout alone', () => {
    expect(sortWorkout(workout([])).workout_exercises).toEqual([])
  })
})
