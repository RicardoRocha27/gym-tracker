import { beforeEach, describe, expect, it, vi } from 'vitest'

let updates: { position: unknown; id: unknown }[] = []
let errors: unknown[] = []

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: () => ({
      update: (row: { position: unknown }) => ({
        eq: (_column: string, id: unknown) => {
          updates.push({ position: row.position, id })
          return Promise.resolve({ error: errors.shift() ?? null })
        },
      }),
    }),
  },
}))

const { reorderWorkoutExercises } = await import('./reorderWorkoutExercises')

describe('reorderWorkoutExercises', () => {
  beforeEach(() => {
    updates = []
    errors = []
  })

  it('writes a position for each row that moved', async () => {
    await reorderWorkoutExercises([
      { id: 'e2', position: 1 },
      { id: 'e1', position: 2 },
    ])

    expect(updates).toEqual([
      { id: 'e2', position: 1 },
      { id: 'e1', position: 2 },
    ])
  })

  it('throws when any of them is refused', async () => {
    errors = [null, new Error('offline')]

    await expect(
      reorderWorkoutExercises([
        { id: 'e2', position: 1 },
        { id: 'e1', position: 2 },
      ]),
    ).rejects.toThrow('offline')
  })

  it('attempts every row rather than stopping at the first failure', async () => {
    errors = [new Error('offline'), null]

    await expect(
      reorderWorkoutExercises([
        { id: 'e2', position: 1 },
        { id: 'e1', position: 2 },
      ]),
    ).rejects.toThrow('offline')
    expect(updates).toHaveLength(2)
  })

  it('does nothing when nothing moved', async () => {
    await reorderWorkoutExercises([])
    expect(updates).toEqual([])
  })
})
