import { beforeEach, describe, expect, it, vi } from 'vitest'

type Call = [string, ...unknown[]]
let calls: Call[] = []
let result: { data: unknown; error: unknown } = { data: [], error: null }
let orderCalls = 0

type Chain = Promise<unknown> & Record<string, (...args: unknown[]) => unknown>

/** Two chained .order() calls, and the second is what the caller awaits. */
function chain(): Chain {
  const link = Promise.resolve(result) as Chain
  link.select = (...args) => {
    calls.push(['select', ...args])
    return chain()
  }
  link.is = (...args) => {
    calls.push(['is', ...args])
    return chain()
  }
  link.order = (...args) => {
    calls.push(['order', ...args])
    orderCalls += 1
    return chain()
  }
  return link
}

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: (table: string) => {
      calls.push(['from', table])
      return chain()
    },
  },
}))

const { fetchRoutines } = await import('./fetchRoutines')

const arg = (method: string) => calls.find(([name]) => name === method)?.slice(1)

describe('fetchRoutines', () => {
  beforeEach(() => {
    calls = []
    orderCalls = 0
    result = { data: [], error: null }
  })

  it('hides archived routines by default', async () => {
    await fetchRoutines()
    expect(arg('is')).toEqual(['archived_at', null])
  })

  it('includes them when asked', async () => {
    await fetchRoutines(true)
    expect(arg('is')).toBeUndefined()
  })

  it('puts active routines before archived ones', async () => {
    await fetchRoutines(true)
    const [column, options] = calls.find(([name]) => name === 'order')?.slice(1) ?? []
    expect(column).toBe('archived_at')
    expect(options).toMatchObject({ nullsFirst: true })
  })

  it('then orders by position and created_at, so a shared position stays stable', async () => {
    await fetchRoutines()
    const orders = calls.filter(([name]) => name === 'order').map(([, column]) => column)
    expect(orders).toEqual(['archived_at', 'position', 'created_at'])
    expect(orderCalls).toBe(3)
  })

  it('collapses the aggregate into a plain count', async () => {
    result = {
      data: [
        { id: 'a', name: 'Push', routine_exercises: [{ count: 4 }] },
        { id: 'b', name: 'Pull', routine_exercises: [] },
        { id: 'c', name: 'Legs', routine_exercises: null },
      ],
      error: null,
    }
    const routines = await fetchRoutines()

    expect(routines.map((r) => r.exercise_count)).toEqual([4, 0, 0])
    expect(routines[0]).not.toHaveProperty('routine_exercises')
  })

  it('throws when the query fails', async () => {
    result = { data: null, error: new Error('offline') }
    await expect(fetchRoutines()).rejects.toThrow('offline')
  })

  it('returns an empty list rather than null', async () => {
    result = { data: null, error: null }
    await expect(fetchRoutines()).resolves.toEqual([])
  })
})
