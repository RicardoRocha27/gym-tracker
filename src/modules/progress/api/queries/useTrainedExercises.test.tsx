import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { withProviders } from '@/test/providers'

const fetchTrainedExercises = vi.fn()
vi.mock('../actions/fetchTrainedExercises', () => ({
  fetchTrainedExercises: () => fetchTrainedExercises(),
}))

const { useTrainedExercises } = await import('./useTrainedExercises')

beforeEach(() => {
  fetchTrainedExercises.mockReset()
  fetchTrainedExercises.mockResolvedValue([{ exerciseId: 'x1', name: 'Bench' }])
})

describe('useTrainedExercises', () => {
  it('reads the exercises there is history for', async () => {
    const { result } = renderHook(() => useTrainedExercises(), { wrapper: withProviders() })
    await waitFor(() => expect(result.current.exercises).toHaveLength(1))
  })

  it('is an empty list before it arrives, not undefined', () => {
    const { result } = renderHook(() => useTrainedExercises(), { wrapper: withProviders() })
    expect(result.current.exercises).toEqual([])
  })
})
