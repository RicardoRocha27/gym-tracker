import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const addWorkoutSet = vi.fn()
vi.mock('../actions/addWorkoutSet', () => ({
  addWorkoutSet: (...args: unknown[]) => addWorkoutSet(...args),
}))

const { useAddWorkoutSet } = await import('./useAddWorkoutSet')
const { workoutKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidate, ...renderHook(() => useAddWorkoutSet(), { wrapper }) }
}

describe('useAddWorkoutSet', () => {
  beforeEach(() => {
    addWorkoutSet.mockReset()
    addWorkoutSet.mockResolvedValue('new-set')
  })

  it('seeds the new set from the one before it', async () => {
    const { result } = setup()
    await act(async () =>
      result.current.mutate({
        workoutExerciseId: 'e1',
        position: 3,
        seed: { weight: 60, reps: 8, seconds: null },
      }),
    )
    // The first argument only: passing the action straight to mutationFn means TanStack also
    // hands it a context, so asserting on arity would couple this test to that detail.
    expect(addWorkoutSet.mock.calls[0][0]).toMatchObject({
      workoutExerciseId: 'e1',
      position: 3,
      seed: { weight: 60, reps: 8, seconds: null },
    })
  })

  it('refetches, since the row id and timestamp come from the write', async () => {
    const { invalidate, result } = setup()
    await act(async () => result.current.mutate({ workoutExerciseId: 'e1', position: 1 }))
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: workoutKeys.active }))
  })

  it('reports failure rather than showing a set that was never created', async () => {
    addWorkoutSet.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { result } = setup()
    await act(async () => result.current.mutate({ workoutExerciseId: 'e1', position: 1 }))
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
