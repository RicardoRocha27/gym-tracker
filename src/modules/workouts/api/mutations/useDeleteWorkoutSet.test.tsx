import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { WorkoutDetail } from '../types'

const deleteWorkoutSet = vi.fn()
vi.mock('../actions/deleteWorkoutSet', () => ({
  deleteWorkoutSet: (...args: unknown[]) => deleteWorkoutSet(...args),
}))

const { useDeleteWorkoutSet } = await import('./useDeleteWorkoutSet')
const { workoutKeys } = await import('../keys')

const workout = () =>
  ({
    id: 'w1',
    workout_exercises: [
      {
        id: 'e1',
        workout_sets: [
          { id: 's1', reps: 8 },
          { id: 's2', reps: 8 },
        ],
      },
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
  const sets = () =>
    queryClient
      .getQueryData<WorkoutDetail>(workoutKeys.active)
      ?.workout_exercises[0].workout_sets.map((s) => s.id)
  return { sets, ...renderHook(() => useDeleteWorkoutSet(), { wrapper }) }
}

describe('useDeleteWorkoutSet', () => {
  beforeEach(() => {
    deleteWorkoutSet.mockReset()
    deleteWorkoutSet.mockResolvedValue(undefined)
  })

  it('removes the row at once', async () => {
    const { sets, result } = setup()
    await act(async () => result.current.mutate('s1'))
    expect(sets()).toEqual(['s2'])
  })

  it('puts it back when the write is refused', async () => {
    deleteWorkoutSet.mockImplementation(async () => {
      throw new Error('offline')
    })
    const { sets, result } = setup()

    await act(async () => result.current.mutate('s1'))

    await waitFor(() => expect(sets()).toEqual(['s1', 's2']))
  })
})
