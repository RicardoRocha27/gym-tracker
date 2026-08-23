import { beforeEach, describe, expect, it, vi } from 'vitest'

let calls: [string, ...unknown[]][] = []
let error: unknown = null

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: (table: string) => {
      calls.push(['from', table])
      return {
        delete: () => ({
          eq: (...args: unknown[]) => {
            calls.push(['eq', ...args])
            return Promise.resolve({ error })
          },
        }),
      }
    },
  },
}))

const { deleteWorkoutExercise } = await import('./deleteWorkoutExercise')

describe('deleteWorkoutExercise', () => {
  beforeEach(() => {
    calls = []
    error = null
  })

  it('deletes the one row, letting the cascade take its sets', async () => {
    await deleteWorkoutExercise('e1')
    expect(calls).toEqual([
      ['from', 'workout_exercises'],
      ['eq', 'id', 'e1'],
    ])
  })

  it('throws when the delete fails', async () => {
    error = new Error('offline')
    await expect(deleteWorkoutExercise('e1')).rejects.toThrow('offline')
  })
})
