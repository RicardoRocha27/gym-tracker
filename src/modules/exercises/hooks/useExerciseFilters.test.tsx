import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { withProviders } from '@/test/providers'
import { useExerciseFilters } from './useExerciseFilters'

const render = (url = '/exercises') =>
  renderHook(() => useExerciseFilters(), { wrapper: withProviders([url]) })

/**
 * nuqs queues URL writes and flushes them asynchronously, so a synchronous act() leaves the
 * queue undrained and the change unobservable. Awaiting an async act drains it.
 */
const change = (run: () => void) => act(async () => void run())

describe('useExerciseFilters', () => {
  it('reads filters out of the URL', () => {
    const { result } = render('/exercises?q=bench&muscle=arms&category=strength')
    expect(result.current.filters).toEqual({
      search: 'bench',
      muscleGroup: 'arms',
      equipment: null,
      category: 'strength',
      favouritesOnly: false,
      customOnly: false,
    })
    expect(result.current.isFiltered).toBe(true)
  })

  it('ignores values it does not recognise, because anyone can edit a URL', () => {
    const { result } = render('/exercises?muscle=tentacles&category=interpretive-dance')
    expect(result.current.filters.muscleGroup).toBeNull()
    expect(result.current.filters.category).toBeNull()
    expect(result.current.isFiltered).toBe(false)
  })

  it('writes a filter back to the URL', async () => {
    const { result } = render()
    await change(() => result.current.setFilters({ muscleGroup: 'legs' }))
    expect(result.current.filters.muscleGroup).toBe('legs')
  })

  it('keeps the filters it was not asked to change', async () => {
    const { result } = render('/exercises?q=squat')
    await change(() => result.current.setFilters({ muscleGroup: 'legs' }))
    expect(result.current.filters.search).toBe('squat')
    expect(result.current.filters.muscleGroup).toBe('legs')
  })

  it('drops a filter set back to null, rather than leaving an empty param', async () => {
    const { result } = render('/exercises?muscle=legs')
    await change(() => result.current.setFilters({ muscleGroup: null }))
    expect(result.current.filters.muscleGroup).toBeNull()
  })

  it('treats an emptied search as no search', async () => {
    const { result } = render('/exercises?q=squat')
    await change(() => result.current.setFilters({ search: '' }))
    expect(result.current.filters.search).toBe('')
    expect(result.current.isFiltered).toBe(false)
  })

  it('reads the favourites flag out of the URL', () => {
    expect(render('/exercises?fav=true').result.current.filters.favouritesOnly).toBe(true)
    expect(render('/exercises').result.current.filters.favouritesOnly).toBe(false)
  })

  it('drops the favourites param when switched off, rather than writing fav=false', async () => {
    const { result } = render('/exercises?fav=true')
    await change(() => result.current.setFilters({ favouritesOnly: false }))
    expect(result.current.filters.favouritesOnly).toBe(false)
    expect(result.current.isFiltered).toBe(false)
  })

  it('reads the my-exercises flag out of the URL', () => {
    expect(render('/exercises?mine=true').result.current.filters.customOnly).toBe(true)
    expect(render('/exercises').result.current.filters.customOnly).toBe(false)
  })

  it('combines the two boolean filters rather than replacing one with the other', async () => {
    const { result } = render('/exercises?fav=true')
    await change(() => result.current.setFilters({ customOnly: true }))
    expect(result.current.filters.favouritesOnly).toBe(true)
    expect(result.current.filters.customOnly).toBe(true)
  })

  it('clears everything at once', async () => {
    const { result } = render('/exercises?q=squat&muscle=legs&category=strength')
    await change(() => result.current.clear())
    expect(result.current.filters).toEqual({
      search: '',
      muscleGroup: null,
      equipment: null,
      category: null,
      favouritesOnly: false,
      customOnly: false,
    })
    expect(result.current.isFiltered).toBe(false)
  })
})
