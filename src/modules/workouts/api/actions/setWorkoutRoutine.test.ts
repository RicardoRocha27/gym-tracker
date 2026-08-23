import { beforeEach, describe, expect, it, vi } from 'vitest'

let updates: { row: Record<string, unknown>; id: unknown }[] = []
let error: unknown = null

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: () => ({
      update: (row: Record<string, unknown>) => ({
        eq: (_column: string, id: unknown) => {
          updates.push({ row, id })
          return Promise.resolve({ error })
        },
      }),
    }),
  },
}))

const { setWorkoutRoutine } = await import('./setWorkoutRoutine')

describe('setWorkoutRoutine', () => {
  beforeEach(() => {
    updates = []
    error = null
  })

  it('writes the new routine and its name onto that one workout', async () => {
    await setWorkoutRoutine('w1', { id: 'r2', name: 'Push B' })

    expect(updates).toEqual([{ id: 'w1', row: { routine_id: 'r2', routine_name: 'Push B' } }])
  })

  it('touches nothing the session recorded', async () => {
    await setWorkoutRoutine('w1', { id: 'r2', name: 'Push B' })
    expect(Object.keys(updates[0].row)).toEqual(['routine_id', 'routine_name'])
  })

  it('throws when the write fails', async () => {
    error = new Error('offline')
    await expect(setWorkoutRoutine('w1', { id: 'r2', name: 'Push B' })).rejects.toThrow('offline')
  })
})
