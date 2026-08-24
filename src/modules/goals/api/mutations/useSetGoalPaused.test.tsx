import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const setGoalPaused = vi.fn()
vi.mock('../actions/setGoalPaused', () => ({
  setGoalPaused: (...args: unknown[]) => setGoalPaused(...args),
}))

const { useSetGoalPaused } = await import('./useSetGoalPaused')
const { goalKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidate, ...renderHook(() => useSetGoalPaused(), { wrapper }) }
}

beforeEach(() => {
  setGoalPaused.mockReset()
  setGoalPaused.mockResolvedValue(undefined)
})

describe('useSetGoalPaused', () => {
  it('pauses the goal and reads it back', async () => {
    const { invalidate, result } = setup()

    await act(async () => result.current.mutate({ id: 'g1', paused: true }))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(setGoalPaused.mock.calls[0][0]).toEqual({ id: 'g1', paused: true })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: goalKeys.all })
  })

  it('resumes it just as readily', async () => {
    const { result } = setup()

    await act(async () => result.current.mutate({ id: 'g1', paused: false }))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(setGoalPaused.mock.calls[0][0]).toEqual({ id: 'g1', paused: false })
  })
})
