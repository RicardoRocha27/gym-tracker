import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const setWorkoutStatus = vi.fn()
vi.mock('../actions/setWorkoutStatus', () => ({
  setWorkoutStatus: (...args: unknown[]) => setWorkoutStatus(...args),
}))

const { useSetWorkoutStatus } = await import('./useSetWorkoutStatus')
const { workoutKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidate, ...renderHook(() => useSetWorkoutStatus(), { wrapper }) }
}

describe('useSetWorkoutStatus', () => {
  beforeEach(() => {
    setWorkoutStatus.mockReset()
    setWorkoutStatus.mockResolvedValue(undefined)
  })

  it('finishes a workout', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'w1', status: 'completed' }))
    expect(setWorkoutStatus).toHaveBeenCalledWith('w1', 'completed')
  })

  it('abandons a workout', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'w1', status: 'abandoned' }))
    expect(setWorkoutStatus).toHaveBeenCalledWith('w1', 'abandoned')
  })

  it('refreshes everything, since there is no longer one in progress', async () => {
    const { invalidate, result } = setup()
    await act(async () => result.current.mutate({ id: 'w1', status: 'completed' }))
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: workoutKeys.all }))
  })

  it('reports failure rather than navigating away from an unfinished workout', async () => {
    setWorkoutStatus.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'w1', status: 'completed' }))
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
