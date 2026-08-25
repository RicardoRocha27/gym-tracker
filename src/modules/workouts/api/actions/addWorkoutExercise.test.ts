import { beforeEach, describe, expect, it, vi } from 'vitest'

let inserts: { table: string; row: Record<string, unknown> }[] = []
let failures: Record<string, unknown> = {}

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: (table: string) => ({
      insert: (row: Record<string, unknown>) => {
        inserts.push({ table, row })
        return Promise.resolve({ error: failures[table] ?? null })
      },
    }),
  },
}))

const { addWorkoutExercise } = await import('./addWorkoutExercise')

const picked = {
  id: 'x1',
  name: 'Cable Fly',
  tracking_format: 'weight_reps',
  default_rest_seconds: 60,
}

describe('addWorkoutExercise', () => {
  beforeEach(() => {
    inserts = []
    failures = {}
  })

  it('snapshots the name and format onto the workout', async () => {
    await addWorkoutExercise({ workoutId: 'w1', exercise: picked, position: 4 })

    expect(inserts[0]).toMatchObject({
      table: 'workout_exercises',
      row: {
        workout_id: 'w1',
        exercise_id: 'x1',
        exercise_name: 'Cable Fly',
        tracking_format: 'weight_reps',
        position: 4,
      },
    })
  })

  it('generates the id, so a retry cannot add the exercise twice', async () => {
    const id = await addWorkoutExercise({ workoutId: 'w1', exercise: picked, position: 1 })
    expect(inserts[0].row.id).toBe(id)
  })

  it('gives it a set, since an exercise with none has nothing to log against', async () => {
    const id = await addWorkoutExercise({ workoutId: 'w1', exercise: picked, position: 1 })

    expect(inserts[1]).toMatchObject({
      table: 'workout_sets',
      row: { workout_exercise_id: id, position: 1 },
    })
  })

  it('puts the rest on the set, seeded from the exercise default', async () => {
    await addWorkoutExercise({ workoutId: 'w1', exercise: picked, position: 1 })

    expect(inserts[0].row).not.toHaveProperty('rest_seconds')
    expect(inserts[1].row).toMatchObject({ rest_seconds: 60 })
  })

  it('throws without adding a set when the exercise itself is refused', async () => {
    failures = { workout_exercises: new Error('refused') }

    await expect(
      addWorkoutExercise({ workoutId: 'w1', exercise: picked, position: 1 }),
    ).rejects.toThrow('refused')
    expect(inserts.some(({ table }) => table === 'workout_sets')).toBe(false)
  })

  it('throws when the set is refused, leaving an exercise the card can still add sets to', async () => {
    failures = { workout_sets: new Error('refused') }

    await expect(
      addWorkoutExercise({ workoutId: 'w1', exercise: picked, position: 1 }),
    ).rejects.toThrow('refused')
    expect(inserts[0].table).toBe('workout_exercises')
  })
})
