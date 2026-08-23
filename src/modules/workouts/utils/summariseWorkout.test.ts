import { describe, expect, it } from 'vitest'
import type { WorkoutDetail } from '../api/types'
import { summariseWorkout } from './summariseWorkout'

type SetSpec = {
  done?: boolean
  weight?: number | null
  reps?: number | null
  warmup?: boolean
}

const workout = (
  exercises: SetSpec[][],
  times: { started?: string | null; completed?: string | null } = {},
) =>
  ({
    id: 'w1',
    started_at: 'started' in times ? times.started : '2026-08-23T10:00:00Z',
    completed_at: 'completed' in times ? times.completed : '2026-08-23T11:00:00Z',
    workout_exercises: exercises.map((sets, i) => ({
      id: `e${i}`,
      exercise_name: `Exercise ${i}`,
      workout_sets: sets.map((set, j) => ({
        id: `e${i}s${j}`,
        completed_at: set.done === false ? null : '2026-08-23T10:30:00Z',
        weight: 'weight' in set ? set.weight : 60,
        reps: 'reps' in set ? set.reps : 10,
        is_warmup: set.warmup ?? false,
      })),
    })),
  }) as unknown as WorkoutDetail

describe('summariseWorkout', () => {
  it('adds up weight moved across the completed sets', () => {
    expect(summariseWorkout(workout([[{}, {}]])).volume).toBe(1200)
  })

  it('counts only what was done, not what the routine planned', () => {
    const summary = summariseWorkout(workout([[{}, { done: false }, { done: false }]]))
    expect(summary.setsDone).toBe(1)
    expect(summary.volume).toBe(600)
  })

  it('counts an exercise as done only if a set in it was', () => {
    const summary = summariseWorkout(workout([[{}], [{ done: false }]]))
    expect(summary.exercisesDone).toBe(1)
    expect(summary.setsDone).toBe(1)
  })

  it('leaves warm-ups out of volume, so a heavy day is not flattered by them', () => {
    const summary = summariseWorkout(workout([[{ warmup: true, weight: 20 }, {}]]))
    expect(summary.volume).toBe(600)
    expect(summary.reps).toBe(10)
    // Still work that happened, so the set count includes it.
    expect(summary.setsDone).toBe(2)
  })

  it('treats a bodyweight set as no volume rather than as an error', () => {
    expect(summariseWorkout(workout([[{ weight: null, reps: 12 }]]))).toMatchObject({
      volume: 0,
      reps: 12,
      setsDone: 1,
    })
  })

  it('reads the duration off the two timestamps', () => {
    expect(summariseWorkout(workout([[{}]])).durationSeconds).toBe(3600)
  })

  it('has no duration while the workout is still running', () => {
    expect(summariseWorkout(workout([[{}]], { completed: null })).durationSeconds).toBeNull()
  })

  it('rounds volume to one decimal, since plates come in halves', () => {
    expect(summariseWorkout(workout([[{ weight: 62.5, reps: 3 }]])).volume).toBe(187.5)
  })

  it('summarises an empty workout as zeroes rather than throwing', () => {
    expect(summariseWorkout(workout([]))).toMatchObject({
      setsDone: 0,
      exercisesDone: 0,
      volume: 0,
      reps: 0,
    })
  })
})
