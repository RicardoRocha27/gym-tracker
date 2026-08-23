import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { emptyRoutineDraft } from '../../schemas'

const saveRoutine = vi.fn()
vi.mock('../actions/saveRoutine', () => ({
  saveRoutine: (...args: unknown[]) => saveRoutine(...args),
}))

const { useSaveRoutine } = await import('./useSaveRoutine')
const { routineKeys } = await import('../keys')

const draft = { ...emptyRoutineDraft, name: 'Push day' }

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  queryClient.setQueryData(routineKeys.detail('r1'), { id: 'r1', name: 'stale' })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, invalidate, ...renderHook(() => useSaveRoutine(), { wrapper }) }
}

describe('useSaveRoutine', () => {
  beforeEach(() => {
    saveRoutine.mockReset()
    saveRoutine.mockResolvedValue('r1')
  })

  it('creates when given no id', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ draft }))
    expect(saveRoutine).toHaveBeenCalledWith(draft, undefined)
  })

  it('drops the cached detail, since the contents were replaced wholesale', async () => {
    const { queryClient, result } = setup()
    await act(async () => result.current.mutate({ draft, id: 'r1' }))

    await waitFor(() => expect(queryClient.getQueryData(routineKeys.detail('r1'))).toBeUndefined())
  })

  it('invalidates the lists so a renamed routine sorts correctly', async () => {
    const { invalidate, result } = setup()
    await act(async () => result.current.mutate({ draft }))
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: routineKeys.all }))
  })

  it('keeps the cached detail when the save fails', async () => {
    saveRoutine.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { queryClient, result } = setup()
    await act(async () => result.current.mutate({ draft, id: 'r1' }))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(queryClient.getQueryData(routineKeys.detail('r1'))).toMatchObject({ name: 'stale' })
  })
})
