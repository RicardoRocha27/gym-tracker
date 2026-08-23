import { beforeEach, describe, expect, it, vi } from 'vitest'

let result: { data: unknown; error: unknown } = { data: null, error: null }

type Chain = Record<string, (...args: unknown[]) => unknown>

function chain(): Chain {
  const link: Chain = {}
  for (const method of ['select', 'eq']) link[method] = () => chain()
  link.single = () => Promise.resolve(result)
  return link
}

vi.mock('@/core/api/supabase', () => ({ supabase: { from: () => chain() } }))

const { fetchRoutine } = await import('./fetchRoutine')

const routine = (exercises: unknown[]) => ({
  id: 'r1',
  name: 'Push day',
  routine_exercises: exercises,
})

describe('fetchRoutine', () => {
  beforeEach(() => {
    result = { data: routine([]), error: null }
  })

  it('sorts exercises by position, since PostgREST does not order embedded rows', async () => {
    result = {
      data: routine([
        { id: 'b', position: 2, created_at: '2026-01-01', routine_sets: [] },
        { id: 'a', position: 1, created_at: '2026-01-01', routine_sets: [] },
      ]),
      error: null,
    }
    const detail = await fetchRoutine('r1')
    expect(detail.routine_exercises.map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('breaks a shared position with created_at rather than leaving it to chance', async () => {
    result = {
      data: routine([
        { id: 'later', position: 1, created_at: '2026-02-01', routine_sets: [] },
        { id: 'earlier', position: 1, created_at: '2026-01-01', routine_sets: [] },
      ]),
      error: null,
    }
    const detail = await fetchRoutine('r1')
    expect(detail.routine_exercises.map((e) => e.id)).toEqual(['earlier', 'later'])
  })

  it('sorts the sets under each exercise too', async () => {
    result = {
      data: routine([
        {
          id: 'a',
          position: 1,
          created_at: '2026-01-01',
          routine_sets: [
            { id: 's2', position: 2, created_at: '2026-01-01' },
            { id: 's1', position: 1, created_at: '2026-01-01' },
          ],
        },
      ]),
      error: null,
    }
    const detail = await fetchRoutine('r1')
    expect(detail.routine_exercises[0].routine_sets.map((s) => s.id)).toEqual(['s1', 's2'])
  })

  it('throws when the routine is missing', async () => {
    result = { data: null, error: new Error('no rows') }
    await expect(fetchRoutine('nope')).rejects.toThrow('no rows')
  })
})
