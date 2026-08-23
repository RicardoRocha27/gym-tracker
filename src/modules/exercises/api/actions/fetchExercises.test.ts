import { beforeEach, describe, expect, it, vi } from 'vitest'

type Call = [string, ...unknown[]]
let calls: Call[] = []
let response: { data: unknown; error: unknown } = { data: [], error: null }

// `order` is the terminal call, so it resolves rather than chains.
function builder() {
  const chain: Record<string, unknown> = {}
  const record = (method: string, args: unknown[]) => calls.push([method, ...args])

  for (const method of ['select', 'ilike', 'overlaps', 'eq', 'not']) {
    chain[method] = (...args: unknown[]) => {
      record(method, args)
      return chain
    }
  }
  chain.order = (...args: unknown[]) => {
    record('order', args)
    return Promise.resolve(response)
  }
  return chain
}

vi.mock('@/core/api/supabase', () => ({
  supabase: {
    from: (table: string) => {
      calls.push(['from', table])
      return builder()
    },
  },
}))

const { fetchExercises } = await import('./fetchExercises')
const { emptyFilters } = await import('../types')

const arg = (method: string) => calls.find(([name]) => name === method)?.slice(1)

describe('fetchExercises', () => {
  beforeEach(() => {
    calls = []
    response = { data: [], error: null }
  })

  it('asks Postgres to do the filtering, not the browser', async () => {
    await fetchExercises({ ...emptyFilters, search: 'bench' })
    expect(arg('ilike')).toEqual(['name', '%bench%'])
  })

  it('escapes wildcards in the search term', async () => {
    await fetchExercises({ ...emptyFilters, search: '50%' })
    expect(arg('ilike')).toEqual(['name', '%50\\%%'])
  })

  it('sends no search filter for whitespace, so a stray space does not empty the list', async () => {
    await fetchExercises({ ...emptyFilters, search: '   ' })
    expect(arg('ilike')).toBeUndefined()
  })

  it('expands a muscle group into the dataset muscles it covers', async () => {
    await fetchExercises({ ...emptyFilters, muscleGroup: 'arms' })
    expect(arg('overlaps')).toEqual(['primary_muscles', ['biceps', 'triceps', 'forearms']])
  })

  it('combines filters rather than replacing them', async () => {
    await fetchExercises({
      ...emptyFilters,
      search: 'curl',
      muscleGroup: 'arms',
      equipment: 'dumbbell',
    })
    expect(arg('ilike')).toBeDefined()
    expect(arg('overlaps')).toBeDefined()
    expect(arg('eq')).toEqual(['equipment', 'dumbbell'])
  })

  it('embeds favourites as a left join by default, so every exercise still comes back', async () => {
    await fetchExercises(emptyFilters)
    expect(String(arg('select'))).toContain('exercise_favourites(user_id)')
  })

  it('switches to an inner join for favourites only, which is what filters them', async () => {
    await fetchExercises({ ...emptyFilters, favouritesOnly: true })
    expect(String(arg('select'))).toContain('exercise_favourites!inner(user_id)')
  })

  it('collapses the embed to a boolean so nothing downstream deals in join rows', async () => {
    response = {
      data: [
        { id: 'a', name: 'A', exercise_favourites: [{ user_id: 'u1' }] },
        { id: 'b', name: 'B', exercise_favourites: [] },
      ],
      error: null,
    }
    const rows = await fetchExercises(emptyFilters)
    expect(rows.map((r) => r.is_favourite)).toEqual([true, false])
    expect(rows[0]).not.toHaveProperty('exercise_favourites')
  })

  it('narrows to the users own exercises by owner, which RLS already scopes to them', async () => {
    await fetchExercises({ ...emptyFilters, customOnly: true })
    expect(calls.find(([name]) => name === 'not')?.slice(1)).toEqual(['owner_id', 'is', null])
  })

  it('sends no owner filter by default, so the catalogue is included', async () => {
    await fetchExercises(emptyFilters)
    expect(calls.find(([name]) => name === 'not')).toBeUndefined()
  })

  it('orders by name, which is what makes the letter headings contiguous', async () => {
    await fetchExercises(emptyFilters)
    expect(arg('order')).toEqual(['name'])
  })

  it('throws when the query fails, so the UI can show its error state', async () => {
    response = { data: null, error: new Error('offline') }
    await expect(fetchExercises(emptyFilters)).rejects.toThrow('offline')
  })

  it('returns an empty list rather than null when nothing matches', async () => {
    response = { data: null, error: null }
    await expect(fetchExercises(emptyFilters)).resolves.toEqual([])
  })
})
