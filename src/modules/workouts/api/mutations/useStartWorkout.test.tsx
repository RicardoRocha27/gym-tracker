import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const startWorkout = vi.fn()
vi.mock('../actions/startWorkout', () => ({
  startWorkout: (...args: unknown[]) => startWorkout(...args),
}))

const { useStartWorkout } = await import('./useStartWorkout')
const { workoutKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidate, ...renderHook(() => useStartWorkout(), { wrapper }) }
}

describe('useStartWorkout', () => {
  beforeEach(() => {
    startWorkout.mockReset()
    startWorkout.mockResolvedValue('w1')
  })

  it('starts from a routine', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate('r1'))
    expect(startWorkout).toHaveBeenCalledWith('r1')
  })

  it('starts an empty workout', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate(undefined))
    expect(startWorkout).toHaveBeenCalledWith(undefined)
  })

  it('refreshes the active workout, since it is now this one', async () => {
    const { invalidate, result } = setup()
    await act(async () => result.current.mutate('r1'))
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: workoutKeys.all }))
  })

  it('surfaces already-in-progress rather than pretending it started', async () => {
    startWorkout.mockImplementation(async () => {
      throw { code: '23505' }
    })
    const { result } = setup()
    await act(async () => result.current.mutate('r1'))
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
