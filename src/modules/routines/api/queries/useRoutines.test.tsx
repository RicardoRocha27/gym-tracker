import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchRoutines = vi.fn()
vi.mock('../actions/fetchRoutines', () => ({
  fetchRoutines: (...args: unknown[]) => fetchRoutines(...args),
}))

const { useRoutines } = await import('./useRoutines')

describe('useRoutines', () => {
  beforeEach(() => {
    fetchRoutines.mockReset()
    fetchRoutines.mockResolvedValue([{ id: 'a', name: 'Push', exercise_count: 3 }])
  })

  it('returns the routines', async () => {
    const { result } = renderHook(() => useRoutines(), { wrapper: withProviders() })
    await waitFor(() => expect(result.current.routines).toHaveLength(1))
  })

  it('gives an empty list rather than undefined before anything arrives', () => {
    const { result } = renderHook(() => useRoutines(), { wrapper: withProviders() })
    expect(result.current.routines).toEqual([])
  })

  it('excludes archived routines unless asked', async () => {
    const { result } = renderHook(() => useRoutines(), { wrapper: withProviders() })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(fetchRoutines).toHaveBeenCalledWith(false)
  })

  it('refetches under a separate key when archived are included', async () => {
    const { result, rerender } = renderHook(({ archived }) => useRoutines(archived), {
      wrapper: withProviders(),
      initialProps: { archived: false },
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    rerender({ archived: true })
    await waitFor(() => expect(fetchRoutines).toHaveBeenCalledWith(true))
  })
})
