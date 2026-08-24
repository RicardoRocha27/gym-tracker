import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const saveWeeklyGoal = vi.fn()
vi.mock('../actions/saveWeeklyGoal', () => ({
  saveWeeklyGoal: (...args: unknown[]) => saveWeeklyGoal(...args),
}))

const { useSaveWeeklyGoal } = await import('./useSaveWeeklyGoal')
const { goalKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidate, ...renderHook(() => useSaveWeeklyGoal(), { wrapper }) }
}

beforeEach(() => {
  saveWeeklyGoal.mockReset()
  saveWeeklyGoal.mockResolvedValue(undefined)
})

describe('useSaveWeeklyGoal', () => {
  it('saves the target and reads the goal back', async () => {
    const { invalidate, result } = setup()

    await act(async () => result.current.mutate(5))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(saveWeeklyGoal.mock.calls[0][0]).toBe(5)
    expect(invalidate).toHaveBeenCalledWith({ queryKey: goalKeys.all })
  })

  it('does not read back when the save failed', async () => {
    saveWeeklyGoal.mockRejectedValue(new Error('offline'))
    const { invalidate, result } = setup()

    await act(async () => result.current.mutate(5))
    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(invalidate).not.toHaveBeenCalled()
  })
})
