import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchExerciseHistory = vi.fn()
vi.mock('../actions/fetchExerciseHistory', () => ({
  fetchExerciseHistory: (...args: unknown[]) => fetchExerciseHistory(...args),
}))

const { useExerciseHistory } = await import('./useExerciseHistory')

beforeEach(() => {
  fetchExerciseHistory.mockReset()
  fetchExerciseHistory.mockResolvedValue([{ workoutId: 'w1' }])
})

describe('useExerciseHistory', () => {
  it('reads the history of the exercise it is given', async () => {
    const { result } = renderHook(() => useExerciseHistory('x1'), { wrapper: withProviders() })

    await waitFor(() => expect(result.current.points).toHaveLength(1))
    expect(fetchExerciseHistory).toHaveBeenCalledWith('x1')
  })

  it('does not ask without an exercise', () => {
    renderHook(() => useExerciseHistory(undefined), { wrapper: withProviders() })
    expect(fetchExerciseHistory).not.toHaveBeenCalled()
  })
})
