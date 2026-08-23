import { beforeEach, describe, expect, it, vi } from 'vitest'

let calls: [string, ...unknown[]][] = []
let error: unknown = null

type Chain = Promise<unknown> & { eq: (column: string, value: unknown) => Chain }

function chain(): Chain {
  const link = Promise.resolve({ error }) as Chain
  link.eq = (column, value) => {
    calls.push(['eq', column, value])
    return chain()
  }
  return link
}

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: () => ({
      update: (patch: unknown) => {
        calls.push(['update', patch])
        return chain()
      },
    }),
  },
}))

const { setWorkoutStatus } = await import('./setWorkoutStatus')

const patch = () =>
  calls.find(([name]) => name === 'update')?.[1] as { status: string; completed_at: unknown }

describe('setWorkoutStatus', () => {
  beforeEach(() => {
    calls = []
    error = null
  })

  it('stamps a finish time when completing, which the schema requires', async () => {
    await setWorkoutStatus('w1', 'completed')
    expect(patch().status).toBe('completed')
    expect(Number.isNaN(Date.parse(patch().completed_at as string))).toBe(false)
  })

  it('leaves no finish time when abandoning, since there was no finish', async () => {
    await setWorkoutStatus('w1', 'abandoned')
    expect(patch()).toEqual({ status: 'abandoned', completed_at: null })
  })

  it('scopes the update to the workout', async () => {
    await setWorkoutStatus('w1', 'completed')
    expect(calls.find(([name]) => name === 'eq')?.slice(1)).toEqual(['id', 'w1'])
  })

  it('throws when the update fails', async () => {
    error = new Error('offline')
    await expect(setWorkoutStatus('w1', 'completed')).rejects.toThrow('offline')
  })
})
