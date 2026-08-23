import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchWorkoutPrs = vi.fn()
vi.mock('../actions/fetchWorkoutPrs', () => ({
  fetchWorkoutPrs: (...args: unknown[]) => fetchWorkoutPrs(...args),
}))

const { useWorkoutPrs } = await import('./useWorkoutPrs')

beforeEach(() => {
  fetchWorkoutPrs.mockReset()
  fetchWorkoutPrs.mockResolvedValue([])
})

describe('useWorkoutPrs', () => {
  it('reads what the given workout beat', async () => {
    fetchWorkoutPrs.mockResolvedValue([{ exerciseId: 'x1' }])
    const { result } = renderHook(() => useWorkoutPrs('w1'), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.data).toHaveLength(1))
    expect(fetchWorkoutPrs).toHaveBeenCalledWith('w1')
  })

  it('does not ask without a workout', () => {
    renderHook(() => useWorkoutPrs(undefined), { wrapper: withProviders() })
    expect(fetchWorkoutPrs).not.toHaveBeenCalled()
  })
})
