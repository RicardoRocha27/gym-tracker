import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchActiveWorkout = vi.fn()
vi.mock('../actions/fetchActiveWorkout', () => ({
  fetchActiveWorkout: () => fetchActiveWorkout(),
}))

const { useActiveWorkout } = await import('./useActiveWorkout')

describe('useActiveWorkout', () => {
  beforeEach(() => fetchActiveWorkout.mockReset())

  it('returns the workout in progress', async () => {
    fetchActiveWorkout.mockResolvedValue({ id: 'w1', workout_exercises: [] })
    const { result } = renderHook(() => useActiveWorkout(), { wrapper: withProviders() })
    await waitFor(() => expect(result.current.data).toMatchObject({ id: 'w1' }))
  })

  it('settles on null when there is none, rather than staying pending', async () => {
    fetchActiveWorkout.mockResolvedValue(null)
    const { result } = renderHook(() => useActiveWorkout(), { wrapper: withProviders() })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toBeNull()
  })
})
