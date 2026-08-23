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

const { setRoutineArchived } = await import('./setRoutineArchived')

const patch = () => calls.find(([name]) => name === 'update')?.[1] as { archived_at: unknown }

describe('setRoutineArchived', () => {
  beforeEach(() => {
    calls = []
    error = null
  })

  it('stamps a timestamp when archiving, not a flag', async () => {
    await setRoutineArchived('r1', true)
    expect(typeof patch().archived_at).toBe('string')
    expect(Number.isNaN(Date.parse(patch().archived_at as string))).toBe(false)
  })

  it('clears it when un-archiving', async () => {
    await setRoutineArchived('r1', false)
    expect(patch().archived_at).toBeNull()
  })

  it('scopes the update to the routine', async () => {
    await setRoutineArchived('r1', true)
    expect(calls.find(([name]) => name === 'eq')?.slice(1)).toEqual(['id', 'r1'])
  })

  it('throws when the update fails', async () => {
    error = new Error('offline')
    await expect(setRoutineArchived('r1', true)).rejects.toThrow('offline')
  })
})
