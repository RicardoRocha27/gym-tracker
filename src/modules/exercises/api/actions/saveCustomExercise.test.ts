import { beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyCustomExercise } from '../../schemas'

type Call = [string, ...unknown[]]
let calls: Call[] = []
let result: { data: unknown; error: unknown } = { data: { id: 'row' }, error: null }
let session: { user: { id: string } } | null = { user: { id: 'u1' } }

/**
 * Built on a real Promise with the chain methods hung off it, rather than an object with a
 * hand-written `then`: update ends in .select().single() while other calls are awaited
 * directly, so every link has to be both chainable and awaitable.
 */
type Chain = Promise<unknown> & Record<string, (...args: unknown[]) => unknown>

function chain(): Chain {
  const link = Promise.resolve(result) as Chain
  for (const method of ['eq', 'select', 'single']) {
    link[method] = (...args: unknown[]) => {
      calls.push([method, ...args])
      return method === 'single' ? Promise.resolve(result) : chain()
    }
  }
  return link
}

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    auth: { getSession: () => Promise.resolve({ data: { session }, error: null }) },
    from: (table: string) => {
      calls.push(['from', table])
      return {
        insert: (row: unknown) => {
          calls.push(['insert', row])
          return chain()
        },
        update: (row: unknown) => {
          calls.push(['update', row])
          return chain()
        },
      }
    },
  },
}))

const { saveCustomExercise } = await import('./saveCustomExercise')

const input = { ...emptyCustomExercise, name: 'Landmine press' }
const arg = (method: string) => calls.find(([name]) => name === method)?.slice(1)
const eqs = () =>
  calls.filter(([name]) => name === 'eq').map(([, column, value]) => [column, value])

describe('saveCustomExercise', () => {
  beforeEach(() => {
    calls = []
    result = { data: { id: 'row', name: 'Landmine press' }, error: null }
    session = { user: { id: 'u1' } }
  })

  it('creates against the exercises table', async () => {
    await saveCustomExercise(input)
    expect(arg('from')).toEqual(['exercises'])
    expect(arg('insert')).toBeDefined()
  })

  it('stamps owner_id from the session, not from the caller', async () => {
    await saveCustomExercise(input)
    expect(arg('insert')?.[0]).toMatchObject({ owner_id: 'u1', name: 'Landmine press' })
  })

  it('returns the created row, which the caller needs for its id', async () => {
    await expect(saveCustomExercise(input)).resolves.toMatchObject({ id: 'row' })
  })

  it('updates when given an id, and never inserts', async () => {
    await saveCustomExercise(input, 'existing')
    expect(arg('update')).toBeDefined()
    expect(arg('insert')).toBeUndefined()
  })

  it('scopes an update by owner as well as id, so it cannot touch someone elses row', async () => {
    await saveCustomExercise(input, 'existing')
    expect(eqs()).toEqual([
      ['id', 'existing'],
      ['owner_id', 'u1'],
    ])
  })

  it('does not send owner_id in an update payload, since ownership never changes', async () => {
    await saveCustomExercise(input, 'existing')
    expect(arg('update')?.[0]).not.toHaveProperty('owner_id')
  })

  it('throws when the write fails rather than returning a partial row', async () => {
    result = { data: null, error: new Error('permission denied') }
    await expect(saveCustomExercise(input)).rejects.toThrow('permission denied')
  })

  it('refuses when signed out rather than sending a request RLS would reject', async () => {
    session = null
    await expect(saveCustomExercise(input)).rejects.toThrow(/signed out/)
  })
})
