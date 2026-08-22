import { beforeEach, describe, expect, it, vi } from 'vitest'

let calls: [string, ...unknown[]][] = []
let response: { data: unknown; error: unknown } = { data: null, error: null }

function builder() {
  const chain: Record<string, unknown> = {}
  for (const method of ['select', 'eq']) {
    chain[method] = (...args: unknown[]) => {
      calls.push([method, ...args])
      return chain
    }
  }
  chain.single = () => Promise.resolve(response)
  return chain
}

vi.mock('@/core/api/supabase', () => ({
  supabase: { from: () => builder() },
}))

const { fetchExercise } = await import('./fetchExercise')

describe('fetchExercise', () => {
  beforeEach(() => {
    calls = []
    response = { data: { id: 'x' }, error: null }
  })

  it('looks one up by id', async () => {
    await expect(fetchExercise('x')).resolves.toEqual({ id: 'x' })
    expect(calls.find(([name]) => name === 'eq')?.slice(1)).toEqual(['id', 'x'])
  })

  it('throws when the row is missing, so the page can show its error state', async () => {
    response = { data: null, error: new Error('no rows') }
    await expect(fetchExercise('nope')).rejects.toThrow('no rows')
  })
})
