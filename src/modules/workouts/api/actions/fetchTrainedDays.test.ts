import { beforeEach, describe, expect, it, vi } from 'vitest'

let calls: [string, ...unknown[]][] = []
let result: { data: unknown; error: unknown } = { data: [], error: null }

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: () => {
      const link = Promise.resolve(result) as Promise<unknown> &
        Record<string, (...args: unknown[]) => unknown>

      for (const method of ['select', 'eq', 'gte', 'lte', 'order']) {
        Object.assign(link, {
          [method]: (...args: unknown[]) => {
            calls.push([method, ...args])
            return link
          },
        })
      }

      return link
    },
  },
}))

const { fetchTrainedDays } = await import('./fetchTrainedDays')

const range = { from: '2026-07-31T00:00:00Z', to: '2026-09-01T00:00:00Z' }

describe('fetchTrainedDays', () => {
  beforeEach(() => {
    calls = []
    result = { data: [], error: null }
  })

  it('asks only for finished workouts', async () => {
    await fetchTrainedDays(range)
    expect(calls.find(([name]) => name === 'eq')?.slice(1)).toEqual(['status', 'completed'])
  })

  it('asks only for the span in view', async () => {
    await fetchTrainedDays(range)
    expect(calls.find(([name]) => name === 'gte')?.slice(1)).toEqual(['started_at', range.from])
    expect(calls.find(([name]) => name === 'lte')?.slice(1)).toEqual(['started_at', range.to])
  })

  it('asks for three columns, not the workout', async () => {
    await fetchTrainedDays(range)
    expect(calls.find(([name]) => name === 'select')?.[1]).toBe('id, started_at, routine_name')
  })

  it('reads the rows into something a calendar can mark', async () => {
    result = {
      data: [{ id: 'w1', started_at: '2026-08-23T10:00:00Z', routine_name: 'Push' }],
      error: null,
    }
    await expect(fetchTrainedDays(range)).resolves.toEqual([
      { workoutId: 'w1', startedAt: '2026-08-23T10:00:00Z', routineName: 'Push' },
    ])
  })

  it('throws when the query fails', async () => {
    result = { data: null, error: new Error('offline') }
    await expect(fetchTrainedDays(range)).rejects.toThrow('offline')
  })
})
