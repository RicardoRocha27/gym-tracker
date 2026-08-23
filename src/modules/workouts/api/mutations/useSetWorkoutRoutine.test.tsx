import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const setWorkoutRoutine = vi.fn()
vi.mock('../actions/setWorkoutRoutine', () => ({
  setWorkoutRoutine: (...args: unknown[]) => setWorkoutRoutine(...args),
}))

const { useSetWorkoutRoutine } = await import('./useSetWorkoutRoutine')
const { workoutKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { wrapper, invalidate, ...renderHook(() => useSetWorkoutRoutine(), { wrapper }) }
}

beforeEach(() => {
  setWorkoutRoutine.mockReset()
  setWorkoutRoutine.mockResolvedValue(undefined)
})

describe('useSetWorkoutRoutine', () => {
  it('re-reads the workout and the list, which both name the routine', async () => {
    const { invalidate, result } = setup()

    await act(async () =>
      result.current.mutate({ workoutId: 'w1', routine: { id: 'r2', name: 'Push B' } }),
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(invalidate).toHaveBeenCalledWith({ queryKey: workoutKeys.detail('w1') })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: workoutKeys.history })
  })

  it('does not re-read when the write failed', async () => {
    setWorkoutRoutine.mockRejectedValue(new Error('offline'))
    const { invalidate, result } = setup()

    await act(async () =>
      result.current.mutate({ workoutId: 'w1', routine: { id: 'r2', name: 'Push B' } }),
    )
    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(invalidate).not.toHaveBeenCalled()
  })
})
