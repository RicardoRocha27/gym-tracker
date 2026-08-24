import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const substituteWorkoutExercise = vi.fn()
vi.mock('../actions/substituteWorkoutExercise', () => ({
  substituteWorkoutExercise: (...args: unknown[]) => substituteWorkoutExercise(...args),
}))

const { useSubstituteWorkoutExercise } = await import('./useSubstituteWorkoutExercise')
const { workoutKeys } = await import('../keys')

const picked = {
  id: 'x9',
  name: 'Dumbbell Press',
  tracking_format: 'weight_reps',
  default_rest_seconds: 75,
}

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidate, ...renderHook(() => useSubstituteWorkoutExercise(), { wrapper }) }
}

beforeEach(() => {
  substituteWorkoutExercise.mockReset()
  substituteWorkoutExercise.mockResolvedValue(undefined)
})

describe('useSubstituteWorkoutExercise', () => {
  it('reads the workout back, since two writes decided the result', async () => {
    const { invalidate, result } = setup()

    await act(async () => result.current.mutate({ workoutExerciseId: 'e1', exercise: picked }))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    // workoutKeys.all, so last-time performance is re-read too: it is keyed by exercise.
    expect(invalidate).toHaveBeenCalledWith({ queryKey: workoutKeys.all })
  })

  it('does not re-read when the swap failed', async () => {
    substituteWorkoutExercise.mockRejectedValue(new Error('offline'))
    const { invalidate, result } = setup()

    await act(async () => result.current.mutate({ workoutExerciseId: 'e1', exercise: picked }))
    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(invalidate).not.toHaveBeenCalled()
  })
})
