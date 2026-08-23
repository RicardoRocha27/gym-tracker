import { beforeEach, describe, expect, it, vi } from 'vitest'

let calls: [string, ...unknown[]][] = []
let result: { data: unknown; error: unknown } = { data: null, error: null }

type Chain = Record<string, (...args: unknown[]) => unknown>

function chain(): Chain {
  const link: Chain = {}
  for (const method of ['select', 'eq']) {
    link[method] = (...args: unknown[]) => {
      calls.push([method, ...args])
      return chain()
    }
  }
  link.maybeSingle = () => Promise.resolve(result)
  return link
}

vi.mock('@/core/api/supabase', () => ({ supabase: { from: () => chain() } }))

const { fetchWorkout } = await import('./fetchWorkout')

describe('fetchWorkout', () => {
  beforeEach(() => {
    calls = []
    result = { data: null, error: null }
  })

  it('asks for the one id, without filtering on status', async () => {
    await fetchWorkout('w1')
    const filters = calls.filter(([name]) => name === 'eq').map(([, ...args]) => args)
    expect(filters).toEqual([['id', 'w1']])
  })

  it('returns null for an id that is not yours, since RLS just returns nothing', async () => {
    await expect(fetchWorkout('someone-elses')).resolves.toBeNull()
  })

  it('sorts what it finds, since embedded rows arrive unordered', async () => {
    result = {
      data: {
        id: 'w1',
        workout_exercises: [
          { id: 'b', position: 2, created_at: '2026-01-01', workout_sets: [] },
          { id: 'a', position: 1, created_at: '2026-01-01', workout_sets: [] },
        ],
      },
      error: null,
    }
    const workout = await fetchWorkout('w1')
    expect(workout?.workout_exercises.map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('throws when the query fails', async () => {
    result = { data: null, error: new Error('offline') }
    await expect(fetchWorkout('w1')).rejects.toThrow('offline')
  })
})
