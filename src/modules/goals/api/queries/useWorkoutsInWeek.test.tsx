import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const countWorkoutsBetween = vi.fn()
vi.mock('../actions/countWorkoutsBetween', () => ({
  countWorkoutsBetween: (...args: unknown[]) => countWorkoutsBetween(...args),
}))

const { useWorkoutsInWeek } = await import('./useWorkoutsInWeek')

const range = { from: '2026-08-24T00:00:00Z', to: '2026-08-31T00:00:00Z' }

beforeEach(() => {
  countWorkoutsBetween.mockReset()
  countWorkoutsBetween.mockResolvedValue(3)
})

describe('useWorkoutsInWeek', () => {
  it('counts the workouts in the span it is given', async () => {
    const { result } = renderHook(() => useWorkoutsInWeek(range), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.data).toBe(3))
    expect(countWorkoutsBetween).toHaveBeenCalledWith(range)
  })

  it('reads again on a fresh mount, so a just-finished workout is counted', async () => {
    const first = renderHook(() => useWorkoutsInWeek(range), { wrapper: withProviders() })
    await waitFor(() => expect(first.result.current.data).toBe(3))

    countWorkoutsBetween.mockResolvedValue(4)
    const second = renderHook(() => useWorkoutsInWeek(range), { wrapper: withProviders() })

    await waitFor(() => expect(second.result.current.data).toBe(4))
  })
})
