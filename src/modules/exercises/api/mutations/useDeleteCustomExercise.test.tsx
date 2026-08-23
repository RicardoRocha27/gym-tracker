import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const deleteCustomExercise = vi.fn()
vi.mock('../actions/deleteCustomExercise', () => ({
  deleteCustomExercise: (...args: unknown[]) => deleteCustomExercise(...args),
}))

const { useDeleteCustomExercise } = await import('./useDeleteCustomExercise')
const { exerciseKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  queryClient.setQueryData(exerciseKeys.detail('gone'), { id: 'gone', name: 'Old lift' })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(() => useDeleteCustomExercise(), { wrapper }) }
}

describe('useDeleteCustomExercise', () => {
  beforeEach(() => {
    deleteCustomExercise.mockReset()
    deleteCustomExercise.mockResolvedValue(undefined)
  })

  it('deletes by id', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate('gone'))
    expect(deleteCustomExercise).toHaveBeenCalledWith('gone')
  })

  it('drops the detail cache, so a back navigation cannot show a deleted exercise', async () => {
    const { queryClient, result } = setup()
    await act(async () => result.current.mutate('gone'))

    await waitFor(() =>
      expect(queryClient.getQueryData(exerciseKeys.detail('gone'))).toBeUndefined(),
    )
  })

  it('keeps the cache when the delete fails', async () => {
    deleteCustomExercise.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { queryClient, result } = setup()
    await act(async () => result.current.mutate('gone'))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(queryClient.getQueryData(exerciseKeys.detail('gone'))).toMatchObject({ id: 'gone' })
  })
})
