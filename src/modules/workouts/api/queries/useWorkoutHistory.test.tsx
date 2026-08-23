import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchWorkouts = vi.fn()
vi.mock('../actions/fetchWorkouts', async () => {
  const actual = await vi.importActual<typeof import('../actions/fetchWorkouts')>(
    '../actions/fetchWorkouts',
  )
  return { ...actual, fetchWorkouts: (...args: unknown[]) => fetchWorkouts(...args) }
})

const { useWorkoutHistory } = await import('./useWorkoutHistory')
const { HISTORY_PAGE_SIZE } = await import('../actions/fetchWorkouts')

const page = (count: number, from = 0) =>
  Array.from({ length: count }, (_, i) => ({
    id: `w${from + i}`,
    started_at: `2026-08-${String(28 - from - i).padStart(2, '0')}T10:00:00Z`,
  }))

beforeEach(() => fetchWorkouts.mockReset())

describe('useWorkoutHistory', () => {
  it('flattens the pages into one list', async () => {
    fetchWorkouts.mockResolvedValue(page(3))
    const { result } = renderHook(() => useWorkoutHistory(), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.workouts).toHaveLength(3))
  })

  it('stops at a short page, since that is the end of history', async () => {
    fetchWorkouts.mockResolvedValue(page(3))
    const { result } = renderHook(() => useWorkoutHistory(), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.hasNextPage).toBe(false)
  })

  it('pages from the last workout it has, not from a count', async () => {
    fetchWorkouts.mockResolvedValueOnce(page(HISTORY_PAGE_SIZE))
    fetchWorkouts.mockResolvedValueOnce(page(2, HISTORY_PAGE_SIZE))

    const { result } = renderHook(() => useWorkoutHistory(), { wrapper: withProviders() })
    await waitFor(() => expect(result.current.hasNextPage).toBe(true))

    result.current.fetchNextPage()
    await waitFor(() => expect(result.current.workouts).toHaveLength(HISTORY_PAGE_SIZE + 2))

    const last = page(HISTORY_PAGE_SIZE).at(-1)
    expect(fetchWorkouts).toHaveBeenLastCalledWith({ before: last?.started_at })
  })

  it('asks for the first page without a cursor', async () => {
    fetchWorkouts.mockResolvedValue([])
    const { result } = renderHook(() => useWorkoutHistory(), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(fetchWorkouts).toHaveBeenCalledWith({ before: undefined })
  })
})
