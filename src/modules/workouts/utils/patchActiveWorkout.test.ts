import { describe, expect, it } from 'vitest'
import type { WorkoutDetail, WorkoutSet } from '../api/types'
import { appendSet, patchSet, removeExercise, removeSet } from './patchActiveWorkout'

const workout = () =>
  ({
    id: 'w1',
    workout_exercises: [
      {
        id: 'e1',
        workout_sets: [
          { id: 's1', reps: 8, completed_at: null },
          { id: 's2', reps: 8, completed_at: null },
        ],
      },
      { id: 'e2', workout_sets: [{ id: 's3', reps: 12, completed_at: null }] },
    ],
  }) as unknown as WorkoutDetail

const setById = (w: WorkoutDetail, id: string) =>
  w.workout_exercises.flatMap((e) => e.workout_sets).find((s) => s.id === id)

describe('patchSet', () => {
  it('changes only the set asked for', () => {
    const next = patchSet(workout(), 's1', { completed_at: '2026-01-01' })
    expect(setById(next, 's1')?.completed_at).toBe('2026-01-01')
    expect(setById(next, 's2')?.completed_at).toBeNull()
    expect(setById(next, 's3')?.completed_at).toBeNull()
  })

  it('finds a set under any exercise, not just the first', () => {
    const next = patchSet(workout(), 's3', { reps: 15 })
    expect(setById(next, 's3')?.reps).toBe(15)
  })

  it('returns the same object for an unknown id, so a stale id forces no re-render', () => {
    const original = workout()
    expect(patchSet(original, 'gone', { reps: 1 })).toBe(original)
  })

  it('leaves untouched exercises identical, so only one branch re-renders', () => {
    const original = workout()
    const next = patchSet(original, 's1', { reps: 9 })
    expect(next.workout_exercises[1]).toBe(original.workout_exercises[1])
  })
})

describe('removeSet', () => {
  it('drops the set', () => {
    const next = removeSet(workout(), 's1')
    expect(setById(next, 's1')).toBeUndefined()
    expect(next.workout_exercises[0].workout_sets).toHaveLength(1)
  })

  it('leaves other exercises alone', () => {
    expect(removeSet(workout(), 's1').workout_exercises[1].workout_sets).toHaveLength(1)
  })
})

describe('appendSet', () => {
  it('adds to the exercise asked for', () => {
    const next = appendSet(workout(), 'e2', { id: 's4', reps: 10 } as unknown as WorkoutSet)
    expect(next.workout_exercises[1].workout_sets.map((s) => s.id)).toEqual(['s3', 's4'])
    expect(next.workout_exercises[0].workout_sets).toHaveLength(2)
  })
})

describe('removeExercise', () => {
  it('drops the exercise and every set under it', () => {
    const next = removeExercise(workout(), 'e1')
    expect(next.workout_exercises.map((e) => e.id)).toEqual(['e2'])
    expect(next.workout_exercises.flatMap((e) => e.workout_sets).map((s) => s.id)).toEqual(['s3'])
  })

  it('leaves the workout as it was when the id matches nothing', () => {
    const next = removeExercise(workout(), 'gone')
    expect(next.workout_exercises.map((e) => e.id)).toEqual(['e1', 'e2'])
  })
})
