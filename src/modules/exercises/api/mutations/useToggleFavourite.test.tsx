import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const setFavourite = vi.fn()
vi.mock('../actions/setFavourite', () => ({
  setFavourite: (...args: unknown[]) => setFavourite(...args),
}))

const { useToggleFavourite } = await import('./useToggleFavourite')
const { exerciseKeys } = await import('../keys')
const { emptyFilters } = await import('../types')

const exercise = (id: string, is_favourite = false) => ({ id, name: id, is_favourite })

function setup(lists: [readonly unknown[], unknown][]) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  for (const [key, data] of lists) queryClient.setQueryData(key, data)

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return { queryClient, ...renderHook(() => useToggleFavourite(), { wrapper }) }
}

const listKey = exerciseKeys.list(emptyFilters)
const otherKey = exerciseKeys.list({ ...emptyFilters, muscleGroup: 'arms' })

describe('useToggleFavourite', () => {
  beforeEach(() => {
    setFavourite.mockReset()
    setFavourite.mockResolvedValue(undefined)
  })

  it('fills the star before the request resolves', async () => {
    let release = () => {}
    setFavourite.mockImplementation(() => new Promise<void>((resolve) => (release = resolve)))
    const { queryClient, result } = setup([[listKey, [exercise('a')]]])

    act(() => result.current.mutate({ exerciseId: 'a', favourite: true }))

    await waitFor(() =>
      expect(queryClient.getQueryData<{ is_favourite: boolean }[]>(listKey)?.[0].is_favourite).toBe(
        true,
      ),
    )
    release()
  })

  it('patches every cached list, so switching filters shows no stale star', async () => {
    const { queryClient, result } = setup([
      [listKey, [exercise('a')]],
      [otherKey, [exercise('a')]],
    ])

    await act(async () => result.current.mutate({ exerciseId: 'a', favourite: true }))

    for (const key of [listKey, otherKey]) {
      expect(queryClient.getQueryData<{ is_favourite: boolean }[]>(key)?.[0].is_favourite).toBe(
        true,
      )
    }
  })

  it('leaves other exercises alone', async () => {
    const { queryClient, result } = setup([[listKey, [exercise('a'), exercise('b')]]])

    await act(async () => result.current.mutate({ exerciseId: 'a', favourite: true }))

    const list = queryClient.getQueryData<{ is_favourite: boolean }[]>(listKey)
    expect(list?.[1].is_favourite).toBe(false)
  })

  it('rolls back when the write fails, rather than claiming a star the server refused', async () => {
    setFavourite.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { queryClient, result } = setup([[listKey, [exercise('a')]]])

    await act(async () => result.current.mutate({ exerciseId: 'a', favourite: true }))

    await waitFor(() =>
      expect(queryClient.getQueryData<{ is_favourite: boolean }[]>(listKey)?.[0].is_favourite).toBe(
        false,
      ),
    )
  })

  it('unfavourites too', async () => {
    const { queryClient, result } = setup([[listKey, [exercise('a', true)]]])

    await act(async () => result.current.mutate({ exerciseId: 'a', favourite: false }))

    expect(queryClient.getQueryData<{ is_favourite: boolean }[]>(listKey)?.[0].is_favourite).toBe(
      false,
    )
    expect(setFavourite).toHaveBeenCalledWith('a', false)
  })
})
