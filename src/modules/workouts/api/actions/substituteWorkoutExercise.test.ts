import { beforeEach, describe, expect, it, vi } from 'vitest'

let updates: { table: string; row: Record<string, unknown>; column: string; id: unknown }[] = []
let failures: Record<string, unknown> = {}

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: (table: string) => ({
      update: (row: Record<string, unknown>) => ({
        eq: (column: string, id: unknown) => {
          updates.push({ table, row, column, id })
          return Promise.resolve({ error: failures[table] ?? null })
        },
      }),
    }),
  },
}))

const { substituteWorkoutExercise } = await import('./substituteWorkoutExercise')

const picked = {
  id: 'x9',
  name: 'Dumbbell Press',
  tracking_format: 'weight_reps',
  default_rest_seconds: 75,
}

describe('substituteWorkoutExercise', () => {
  beforeEach(() => {
    updates = []
    failures = {}
  })

  it('changes which exercise the slot is for', async () => {
    await substituteWorkoutExercise({ workoutExerciseId: 'e1', exercise: picked })

    expect(updates[0]).toEqual({
      table: 'workout_exercises',
      column: 'id',
      id: 'e1',
      row: {
        exercise_id: 'x9',
        exercise_name: 'Dumbbell Press',
        tracking_format: 'weight_reps',
        rest_seconds: 75,
      },
    })
  })

  it('leaves position alone, so the slot keeps its place in the workout', async () => {
    await substituteWorkoutExercise({ workoutExerciseId: 'e1', exercise: picked })
    expect(Object.keys(updates[0].row)).not.toContain('position')
  })

  it('clears the planned numbers, which belonged to the other movement', async () => {
    await substituteWorkoutExercise({ workoutExerciseId: 'e1', exercise: picked })

    expect(updates[1]).toEqual({
      table: 'workout_sets',
      column: 'workout_exercise_id',
      id: 'e1',
      row: { weight: null, reps: null, seconds: null },
    })
  })

  it('does not touch the sets when the swap itself was refused', async () => {
    failures = { workout_exercises: new Error('refused') }

    await expect(
      substituteWorkoutExercise({ workoutExerciseId: 'e1', exercise: picked }),
    ).rejects.toThrow('refused')
    expect(updates.some(({ table }) => table === 'workout_sets')).toBe(false)
  })

  it('throws when the sets cannot be cleared', async () => {
    failures = { workout_sets: new Error('refused') }

    await expect(
      substituteWorkoutExercise({ workoutExerciseId: 'e1', exercise: picked }),
    ).rejects.toThrow('refused')
  })
})
