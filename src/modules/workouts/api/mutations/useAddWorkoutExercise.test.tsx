import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const addWorkoutExercise = vi.fn()
vi.mock('../actions/addWorkoutExercise', () => ({
  addWorkoutExercise: (...args: unknown[]) => addWorkoutExercise(...args),
}))

const { useAddWorkoutExercise } = await import('./useAddWorkoutExercise')
const { workoutKeys } = await import('../keys')

const picked = { id: 'x1', name: 'Fly', tracking_format: 'weight_reps', default_rest_seconds: 60 }

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { wrapper, invalidate }
}

beforeEach(() => {
  addWorkoutExercise.mockReset()
  addWorkoutExercise.mockResolvedValue('e9')
})

describe('useAddWorkoutExercise', () => {
  it('reads the workout back, since the new rows come from the write', async () => {
    const { wrapper, invalidate } = setup()
    const { result } = renderHook(() => useAddWorkoutExercise(), { wrapper })

    await act(async () => result.current.mutate({ workoutId: 'w1', exercise: picked, position: 3 }))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(invalidate).toHaveBeenCalledWith({ queryKey: workoutKeys.active })
    // v5 hands the mutation context along as a second argument; only the first is ours.
    expect(addWorkoutExercise.mock.calls[0][0]).toEqual({
      workoutId: 'w1',
      exercise: picked,
      position: 3,
    })
  })

  it('does not refetch when the write failed', async () => {
    addWorkoutExercise.mockRejectedValue(new Error('offline'))
    const { wrapper, invalidate } = setup()
    const { result } = renderHook(() => useAddWorkoutExercise(), { wrapper })

    await act(async () => result.current.mutate({ workoutId: 'w1', exercise: picked, position: 1 }))
    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(invalidate).not.toHaveBeenCalled()
  })
})
