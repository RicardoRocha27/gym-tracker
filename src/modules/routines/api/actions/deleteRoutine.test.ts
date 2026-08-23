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
    from: (table: string) => {
      calls.push(['from', table])
      return {
        delete: () => {
          calls.push(['delete'])
          return chain()
        },
      }
    },
  },
}))

const { deleteRoutine } = await import('./deleteRoutine')

describe('deleteRoutine', () => {
  beforeEach(() => {
    calls = []
    error = null
  })

  it('deletes the routine by id, letting the cascade take its contents', async () => {
    await deleteRoutine('r1')
    expect(calls).toEqual([['from', 'routines'], ['delete'], ['eq', 'id', 'r1']])
  })

  it('throws when the delete fails', async () => {
    error = new Error('offline')
    await expect(deleteRoutine('r1')).rejects.toThrow('offline')
  })
})
