import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchLastPerformance = vi.fn()
vi.mock('../actions/fetchLastPerformance', () => ({
  fetchLastPerformance: (...args: unknown[]) => fetchLastPerformance(...args),
}))

const { useLastPerformance } = await import('./useLastPerformance')

describe('useLastPerformance', () => {
  beforeEach(() => {
    fetchLastPerformance.mockReset()
    fetchLastPerformance.mockResolvedValue({ ex1: { performedAt: '2026-08-01', sets: [] } })
  })

  it('returns what happened last time, keyed by exercise', async () => {
    const { result } = renderHook(() => useLastPerformance('w1'), { wrapper: withProviders() })
    await waitFor(() => expect(result.current.data).toHaveProperty('ex1'))
  })

  it('does not fire without a workout, so no request goes out before one exists', () => {
    renderHook(() => useLastPerformance(undefined), { wrapper: withProviders() })
    expect(fetchLastPerformance).not.toHaveBeenCalled()
  })

  it('fetches once, since history does not change while a workout is in progress', async () => {
    const { result, rerender } = renderHook(() => useLastPerformance('w1'), {
      wrapper: withProviders(),
    })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    rerender()
    expect(fetchLastPerformance).toHaveBeenCalledOnce()
  })
})
