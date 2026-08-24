import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchTrainedDays = vi.fn()
vi.mock('../actions/fetchTrainedDays', () => ({
  fetchTrainedDays: (...args: unknown[]) => fetchTrainedDays(...args),
}))

const { useTrainedDays } = await import('./useTrainedDays')

const range = { from: '2026-07-31T00:00:00Z', to: '2026-09-01T00:00:00Z' }

beforeEach(() => {
  fetchTrainedDays.mockReset()
  fetchTrainedDays.mockResolvedValue([{ workoutId: 'w1' }])
})

describe('useTrainedDays', () => {
  it('reads the workouts in the span it is given', async () => {
    const { result } = renderHook(() => useTrainedDays(range), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.days).toHaveLength(1))
    expect(fetchTrainedDays).toHaveBeenCalledWith(range)
  })

  it('is an empty list before it arrives, not undefined', () => {
    const { result } = renderHook(() => useTrainedDays(range), { wrapper: withProviders() })
    expect(result.current.days).toEqual([])
  })
})
