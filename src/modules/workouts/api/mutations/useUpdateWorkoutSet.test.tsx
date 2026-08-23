import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { WorkoutDetail } from '../types'

const updateWorkoutSet = vi.fn()
vi.mock('../actions/updateWorkoutSet', () => ({
  updateWorkoutSet: (...args: unknown[]) => updateWorkoutSet(...args),
}))

const { useUpdateWorkoutSet } = await import('./useUpdateWorkoutSet')
const { workoutKeys } = await import('../keys')

const workout = () =>
  ({
    id: 'w1',
    workout_exercises: [
      { id: 'e1', workout_sets: [{ id: 's1', reps: 8, weight: 60, completed_at: null }] },
    ],
  }) as unknown as WorkoutDetail

function setup() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  queryClient.setQueryData(workoutKeys.active, workout())
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const set = () =>
    queryClient.getQueryData<WorkoutDetail>(workoutKeys.active)?.workout_exercises[0]
      .workout_sets[0]
  return { queryClient, set, ...renderHook(() => useUpdateWorkoutSet(), { wrapper }) }
}

describe('useUpdateWorkoutSet', () => {
  beforeEach(() => {
    updateWorkoutSet.mockReset()
    updateWorkoutSet.mockResolvedValue(undefined)
  })

  it('marks the set complete before the request resolves', async () => {
    let release = () => {}
    updateWorkoutSet.mockImplementation(() => new Promise<void>((r) => (release = r)))
    const { set, result } = setup()

    act(() => result.current.mutate({ setId: 's1', patch: { completed_at: '2026-01-01' } }))

    await waitFor(() => expect(set()?.completed_at).toBe('2026-01-01'))
    release()
  })

  it('applies an edited weight to the cache', async () => {
    const { set, result } = setup()
    await act(async () => result.current.mutate({ setId: 's1', patch: { weight: 65 } }))
    expect(set()?.weight).toBe(65)
  })

  it('rolls back when the write fails, rather than claiming a logged set', async () => {
    updateWorkoutSet.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { set, result } = setup()

    await act(async () =>
      result.current.mutate({ setId: 's1', patch: { completed_at: '2026-01-01' } }),
    )

    await waitFor(() => expect(set()?.completed_at).toBeNull())
  })

  it('passes the patch through untouched', async () => {
    const { result } = setup()
    await act(async () => result.current.mutate({ setId: 's1', patch: { rpe: 8 } }))
    expect(updateWorkoutSet).toHaveBeenCalledWith('s1', { rpe: 8 })
  })

  it('does not refetch on success, so rows cannot reorder mid-session', async () => {
    const { queryClient, result } = setup()
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
    await act(async () => result.current.mutate({ setId: 's1', patch: { reps: 9 } }))
    expect(invalidate).not.toHaveBeenCalled()
  })
})
