import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchExercises = vi.fn()
vi.mock('../actions/fetchExercises', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../actions/fetchExercises')>()),
  fetchExercises: (...args: unknown[]) => fetchExercises(...args),
}))

const { useExercises } = await import('./useExercises')
const { emptyFilters } = await import('../types')

describe('useExercises', () => {
  beforeEach(() => fetchExercises.mockReset())

  it('returns the whole matching catalogue in one call, which is what letter jumps need', async () => {
    fetchExercises.mockResolvedValue([
      { id: 'a', name: 'Squat' },
      { id: 'b', name: 'Row' },
    ])
    const { result } = renderHook(() => useExercises(emptyFilters), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.exercises).toHaveLength(2))
    expect(fetchExercises).toHaveBeenCalledOnce()
  })

  it('gives an empty list rather than undefined before anything arrives', () => {
    fetchExercises.mockResolvedValue([])
    const { result } = renderHook(() => useExercises(emptyFilters), { wrapper: withProviders() })

    expect(result.current.exercises).toEqual([])
  })

  it('refetches when the filters change, rather than serving the old list', async () => {
    fetchExercises.mockResolvedValue([])
    const { result, rerender } = renderHook(
      ({ search }) => useExercises({ ...emptyFilters, search }),
      { wrapper: withProviders(), initialProps: { search: '' } },
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    rerender({ search: 'bench' })
    await waitFor(() => expect(fetchExercises).toHaveBeenCalledTimes(2))
    expect(fetchExercises.mock.calls[1][0]).toMatchObject({ search: 'bench' })
  })
})
