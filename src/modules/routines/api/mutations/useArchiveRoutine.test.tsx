import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const setRoutineArchived = vi.fn()
vi.mock('../actions/setRoutineArchived', () => ({
  setRoutineArchived: (...args: unknown[]) => setRoutineArchived(...args),
}))

const { useArchiveRoutine } = await import('./useArchiveRoutine')
const { routineKeys } = await import('../keys')

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { invalidate, ...renderHook(() => useArchiveRoutine(), { wrapper }) }
}

describe('useArchiveRoutine', () => {
  beforeEach(() => {
    setRoutineArchived.mockReset()
    setRoutineArchived.mockResolvedValue(undefined)
  })

  it('archives', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'r1', archived: true }))
    expect(setRoutineArchived).toHaveBeenCalledWith('r1', true)
  })

  it('un-archives', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ id: 'r1', archived: false }))
    expect(setRoutineArchived).toHaveBeenCalledWith('r1', false)
  })

  it('invalidates every list, since the routine moves between them', async () => {
    const { invalidate, result } = setup()
    await act(async () => result.current.mutate({ id: 'r1', archived: true }))
    await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: routineKeys.all }))
  })
})
