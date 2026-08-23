import { describe, expect, it } from 'vitest'
import type { WorkoutDetail } from '../api/types'
import { moveExercise } from './moveExercise'

const workout = (positions = [1, 2, 3]) =>
  ({
    id: 'w1',
    workout_exercises: positions.map((position, i) => ({
      id: `e${i + 1}`,
      exercise_name: `Exercise ${i + 1}`,
      position,
      workout_sets: [],
    })),
  }) as unknown as WorkoutDetail

const order = (w: WorkoutDetail) => w.workout_exercises.map((e) => e.id)

describe('moveExercise', () => {
  it('swaps an exercise with the one above it', () => {
    const moved = moveExercise(workout(), 'e2', 'up')
    expect(order(moved?.workout as WorkoutDetail)).toEqual(['e2', 'e1', 'e3'])
  })

  it('swaps an exercise with the one below it', () => {
    const moved = moveExercise(workout(), 'e2', 'down')
    expect(order(moved?.workout as WorkoutDetail)).toEqual(['e1', 'e3', 'e2'])
  })

  it('writes only the two positions that changed', () => {
    expect(moveExercise(workout(), 'e2', 'up')?.positions).toEqual([
      { id: 'e2', position: 1 },
      { id: 'e1', position: 2 },
    ])
  })

  it('carries the new positions on the cached rows, so the order survives a re-sort', () => {
    const moved = moveExercise(workout(), 'e3', 'up')
    expect(moved?.workout.workout_exercises.map((e) => [e.id, e.position])).toEqual([
      ['e1', 1],
      ['e3', 2],
      ['e2', 3],
    ])
  })

  it('exchanges positions rather than renumbering, so gaps stay harmless', () => {
    const moved = moveExercise(workout([1, 2, 7]), 'e3', 'up')
    expect(order(moved?.workout as WorkoutDetail)).toEqual(['e1', 'e3', 'e2'])
    expect(moved?.positions).toEqual([
      { id: 'e3', position: 2 },
      { id: 'e2', position: 7 },
    ])
  })

  it('will not move the first one up', () => {
    expect(moveExercise(workout(), 'e1', 'up')).toBeNull()
  })

  it('will not move the last one down', () => {
    expect(moveExercise(workout(), 'e3', 'down')).toBeNull()
  })

  it('is null for an exercise that is not there', () => {
    expect(moveExercise(workout(), 'gone', 'up')).toBeNull()
  })

  it('leaves the sets with their exercise', () => {
    const withSets = workout()
    withSets.workout_exercises[1].workout_sets = [{ id: 's1' }] as never
    const moved = moveExercise(withSets, 'e2', 'up')
    expect(moved?.workout.workout_exercises[0].workout_sets.map((s) => s.id)).toEqual(['s1'])
  })
})
