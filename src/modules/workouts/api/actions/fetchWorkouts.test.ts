import { beforeEach, describe, expect, it, vi } from 'vitest'

let calls: [string, ...unknown[]][] = []
let result: { data: unknown; error: unknown } = { data: [], error: null }

/**
 * A real promise with the builder methods hung off it, because the query is awaited after
 * whichever method happens to come last -- .limit() on the first page, .lt() with a cursor.
 */
function chain() {
  const link = Promise.resolve(result) as Promise<unknown> &
    Record<string, (...args: unknown[]) => unknown>

  for (const method of ['select', 'eq', 'order', 'limit', 'lt']) {
    Object.assign(link, {
      [method]: (...args: unknown[]) => {
        calls.push([method, ...args])
        return chain()
      },
    })
  }

  return link
}

vi.mock('@/core/api/supabase', () => ({ supabase: { from: () => chain() } }))

const { fetchWorkouts, HISTORY_PAGE_SIZE } = await import('./fetchWorkouts')

describe('fetchWorkouts', () => {
  beforeEach(() => {
    calls = []
    result = { data: [], error: null }
  })

  it('asks for finished workouts, newest first', async () => {
    await fetchWorkouts()
    expect(calls.find(([name]) => name === 'eq')?.slice(1)).toEqual(['status', 'completed'])
    expect(calls.find(([name]) => name === 'order')?.slice(1)).toEqual([
      'started_at',
      { ascending: false },
    ])
  })

  it('asks for the current routine too, so a row can say the plan moved on', async () => {
    await fetchWorkouts()
    expect(String(calls.find(([name]) => name === 'select')?.[1])).toContain(
      'routine:routines(id, name, created_at, updated_at)',
    )
  })

  it('asks for one page, so opening history is not a full download', async () => {
    await fetchWorkouts()
    expect(calls.find(([name]) => name === 'limit')?.slice(1)).toEqual([HISTORY_PAGE_SIZE])
  })

  it('pages from a timestamp rather than an offset', async () => {
    await fetchWorkouts({ before: '2026-08-01T10:00:00Z' })
    expect(calls.find(([name]) => name === 'lt')?.slice(1)).toEqual([
      'started_at',
      '2026-08-01T10:00:00Z',
    ])
  })

  it('does not filter on a cursor for the first page', async () => {
    await fetchWorkouts()
    expect(calls.some(([name]) => name === 'lt')).toBe(false)
  })

  it('sorts the sets inside each workout, since embedded rows arrive unordered', async () => {
    result = {
      data: [
        {
          id: 'w1',
          workout_exercises: [
            { id: 'b', position: 2, created_at: '2026-01-01', workout_sets: [] },
            { id: 'a', position: 1, created_at: '2026-01-01', workout_sets: [] },
          ],
        },
      ],
      error: null,
    }
    const workouts = await fetchWorkouts()
    expect(workouts[0].workout_exercises.map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('returns an empty list rather than null when there is no history', async () => {
    result = { data: null, error: null }
    await expect(fetchWorkouts()).resolves.toEqual([])
  })

  it('throws when the query fails', async () => {
    result = { data: null, error: new Error('offline') }
    await expect(fetchWorkouts()).rejects.toThrow('offline')
  })
})
