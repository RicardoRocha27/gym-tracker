import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const saveCustomExercise = vi.fn()
vi.mock('../actions/saveCustomExercise', () => ({
  saveCustomExercise: (...args: unknown[]) => saveCustomExercise(...args),
}))

const { useSaveCustomExercise } = await import('./useSaveCustomExercise')
const { exerciseKeys } = await import('../keys')
const { emptyCustomExercise } = await import('../../schemas')

const input = { ...emptyCustomExercise, name: 'Landmine press' }

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, invalidate, ...renderHook(() => useSaveCustomExercise(), { wrapper }) }
}

describe('useSaveCustomExercise', () => {
  beforeEach(() => {
    saveCustomExercise.mockReset()
    saveCustomExercise.mockResolvedValue({ id: 'new-id', name: 'Landmine press' })
  })

  it('creates when given no id', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ input }))
    expect(saveCustomExercise).toHaveBeenCalledWith(input, undefined)
  })

  it('updates when given an id', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ input, id: 'existing' }))
    expect(saveCustomExercise).toHaveBeenCalledWith(input, 'existing')
  })

  it('seeds the detail cache, so the saved exercise shows at once', async () => {
    const { queryClient, result } = setup()
    await act(async () => result.current.mutate({ input }))

    await waitFor(() =>
      expect(queryClient.getQueryData(exerciseKeys.detail('new-id'))).toMatchObject({
        name: 'Landmine press',
      }),
    )
  })

  it('invalidates the lists, since a new name changes where it sorts', async () => {
    const { invalidate, result } = setup()
    await act(async () => result.current.mutate({ input }))

    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: exerciseKeys.all }))
  })

  it('reports failure rather than pretending it saved', async () => {
    saveCustomExercise.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { result } = setup()
    await act(async () => result.current.mutate({ input }))
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})
