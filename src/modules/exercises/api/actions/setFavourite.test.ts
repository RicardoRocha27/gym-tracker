import { beforeEach, describe, expect, it, vi } from 'vitest'

let calls: [string, ...unknown[]][] = []
let insertError: { code?: string; message: string } | null = null
let deleteError: { message: string } | null = null
let session: { user: { id: string } } | null = { user: { id: 'u1' } }

/**
 * Built on a real Promise with an `eq` method hung off it, rather than an object with a
 * hand-written `then`: the delete chain is `.delete().eq().eq()` and then awaited, so every
 * link has to be both chainable and awaitable.
 */
function deleteChain(): never {
  const promise = Promise.resolve({ error: deleteError }) as Promise<unknown> & {
    eq: (column: string, value: unknown) => never
  }
  promise.eq = (column, value) => {
    calls.push(['eq', column, value])
    return deleteChain()
  }
  return promise as never
}

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    auth: { getSession: () => Promise.resolve({ data: { session }, error: null }) },
    from: (name: string) => {
      calls.push(['from', name])
      return {
        insert: (row: unknown) => {
          calls.push(['insert', row])
          return Promise.resolve({ error: insertError })
        },
        delete: () => {
          calls.push(['delete'])
          return deleteChain()
        },
      }
    },
  },
}))

const { setFavourite } = await import('./setFavourite')

describe('setFavourite', () => {
  beforeEach(() => {
    calls = []
    insertError = null
    deleteError = null
    session = { user: { id: 'u1' } }
  })

  it('inserts rather than upserts, so no UPDATE privilege is needed', async () => {
    await setFavourite('e1', true)
    expect(calls.find(([name]) => name === 'insert')?.[1]).toEqual({
      user_id: 'u1',
      exercise_id: 'e1',
    })
  })

  it('treats an already-favourited row as success', async () => {
    insertError = { code: '23505', message: 'duplicate key' }
    await expect(setFavourite('e1', true)).resolves.toBeUndefined()
  })

  it('still throws on a real insert failure', async () => {
    insertError = { code: '42501', message: 'permission denied' }
    await expect(setFavourite('e1', true)).rejects.toThrow('permission denied')
  })

  it('scopes the delete to the signed-in user and the exercise', async () => {
    await setFavourite('e1', false)
    const eqs = calls.filter(([name]) => name === 'eq').map(([, column, value]) => [column, value])
    expect(eqs).toEqual([
      ['user_id', 'u1'],
      ['exercise_id', 'e1'],
    ])
  })

  it('refuses when signed out rather than sending a request RLS would reject', async () => {
    session = null
    await expect(setFavourite('e1', true)).rejects.toThrow(/signed out/)
  })
})
