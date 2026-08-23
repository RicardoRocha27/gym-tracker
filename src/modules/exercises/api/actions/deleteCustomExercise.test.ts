import { beforeEach, describe, expect, it, vi } from 'vitest'

let calls: [string, ...unknown[]][] = []
let error: unknown = null
let session: { user: { id: string } } | null = { user: { id: 'u1' } }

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
    auth: { getSession: () => Promise.resolve({ data: { session }, error: null }) },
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

const { deleteCustomExercise } = await import('./deleteCustomExercise')

describe('deleteCustomExercise', () => {
  beforeEach(() => {
    calls = []
    error = null
    session = { user: { id: 'u1' } }
  })

  it('scopes the delete by owner as well as id', async () => {
    await deleteCustomExercise('gone')
    expect(calls.filter(([name]) => name === 'eq').map(([, c, v]) => [c, v])).toEqual([
      ['id', 'gone'],
      ['owner_id', 'u1'],
    ])
  })

  it('throws when the delete fails', async () => {
    error = new Error('offline')
    await expect(deleteCustomExercise('gone')).rejects.toThrow('offline')
  })

  it('refuses when signed out', async () => {
    session = null
    await expect(deleteCustomExercise('gone')).rejects.toThrow(/signed out/)
  })
})
