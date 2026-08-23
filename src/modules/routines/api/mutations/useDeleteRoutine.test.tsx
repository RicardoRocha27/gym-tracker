import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const deleteRoutine = vi.fn()
vi.mock('../actions/deleteRoutine', () => ({
  deleteRoutine: (...args: unknown[]) => deleteRoutine(...args),
}))

const { useDeleteRoutine } = await import('./useDeleteRoutine')
const { routineKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  queryClient.setQueryData(routineKeys.detail('r1'), { id: 'r1', name: 'Push' })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(() => useDeleteRoutine(), { wrapper }) }
}

describe('useDeleteRoutine', () => {
  beforeEach(() => {
    deleteRoutine.mockReset()
    deleteRoutine.mockResolvedValue(undefined)
  })

  it('deletes by id', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate('r1'))
    expect(deleteRoutine).toHaveBeenCalledWith('r1')
  })

  it('drops the cached detail, so going back cannot show a deleted routine', async () => {
    const { queryClient, result } = setup()
    await act(async () => result.current.mutate('r1'))
    await waitFor(() => expect(queryClient.getQueryData(routineKeys.detail('r1'))).toBeUndefined())
  })

  it('keeps the cache when the delete fails', async () => {
    deleteRoutine.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { queryClient, result } = setup()
    await act(async () => result.current.mutate('r1'))
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(queryClient.getQueryData(routineKeys.detail('r1'))).toMatchObject({ id: 'r1' })
  })
})
