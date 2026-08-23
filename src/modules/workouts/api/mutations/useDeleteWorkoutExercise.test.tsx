import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { WorkoutDetail } from '../types'

const deleteWorkoutExercise = vi.fn()
vi.mock('../actions/deleteWorkoutExercise', () => ({
  deleteWorkoutExercise: (...args: unknown[]) => deleteWorkoutExercise(...args),
}))

const { useDeleteWorkoutExercise } = await import('./useDeleteWorkoutExercise')
const { workoutKeys } = await import('../keys')

const workout = () =>
  ({
    id: 'w1',
    workout_exercises: [
      { id: 'e1', exercise_name: 'Bench', workout_sets: [{ id: 's1' }, { id: 's2' }] },
      { id: 'e2', exercise_name: 'Row', workout_sets: [{ id: 's3' }] },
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
  const cached = () => queryClient.getQueryData<WorkoutDetail>(workoutKeys.active)
  const ids = () => cached()?.workout_exercises.map((e) => e.id)

  return { wrapper, cached, ids }
}

beforeEach(() => {
  deleteWorkoutExercise.mockReset()
  deleteWorkoutExercise.mockResolvedValue(undefined)
})

describe('useDeleteWorkoutExercise', () => {
  it('takes the card off screen before the write lands', async () => {
    const { wrapper, ids } = setup()
    const { result } = renderHook(() => useDeleteWorkoutExercise(), { wrapper })

    await act(async () => result.current.mutate('e1'))
    expect(ids()).toEqual(['e2'])
  })

  it('puts it back with its sets when the write is refused', async () => {
    deleteWorkoutExercise.mockRejectedValue(new Error('offline'))
    const { wrapper, cached, ids } = setup()
    const { result } = renderHook(() => useDeleteWorkoutExercise(), { wrapper })

    await act(async () => result.current.mutate('e1'))
    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(ids()).toEqual(['e1', 'e2'])
    expect(cached()?.workout_exercises[0].workout_sets).toHaveLength(2)
  })

  it('leaves the other exercises alone', async () => {
    const { wrapper, cached } = setup()
    const { result } = renderHook(() => useDeleteWorkoutExercise(), { wrapper })

    await act(async () => result.current.mutate('e1'))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(cached()?.workout_exercises).toEqual([
      { id: 'e2', exercise_name: 'Row', workout_sets: [{ id: 's3' }] },
    ])
  })
})
