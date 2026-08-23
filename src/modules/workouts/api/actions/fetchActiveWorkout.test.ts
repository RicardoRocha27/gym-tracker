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

const { fetchActiveWorkout } = await import('./fetchActiveWorkout')

describe('fetchActiveWorkout', () => {
  beforeEach(() => {
    calls = []
    result = { data: null, error: null }
  })

  it('asks only for the active one', async () => {
    await fetchActiveWorkout()
    expect(calls.find(([name]) => name === 'eq')?.slice(1)).toEqual(['status', 'active'])
  })

  it('returns null when there is none, which is the normal case', async () => {
    await expect(fetchActiveWorkout()).resolves.toBeNull()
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
    const workout = await fetchActiveWorkout()
    expect(workout?.workout_exercises.map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('throws when the query fails', async () => {
    result = { data: null, error: new Error('offline') }
    await expect(fetchActiveWorkout()).rejects.toThrow('offline')
  })
})
