import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { WorkoutDetail } from '../types'

const reorderWorkoutExercises = vi.fn()
vi.mock('../actions/reorderWorkoutExercises', () => ({
  reorderWorkoutExercises: (...args: unknown[]) => reorderWorkoutExercises(...args),
}))

const { useMoveWorkoutExercise } = await import('./useMoveWorkoutExercise')
const { workoutKeys } = await import('../keys')

const workout = () =>
  ({
    id: 'w1',
    workout_exercises: [
      { id: 'e1', exercise_name: 'Bench', position: 1, workout_sets: [] },
      { id: 'e2', exercise_name: 'Row', position: 2, workout_sets: [] },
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
  const order = () =>
    queryClient.getQueryData<WorkoutDetail>(workoutKeys.active)?.workout_exercises.map((e) => e.id)

  return { wrapper, order, ...renderHook(() => useMoveWorkoutExercise(), { wrapper }) }
}

beforeEach(() => {
  reorderWorkoutExercises.mockReset()
  reorderWorkoutExercises.mockResolvedValue(undefined)
})

describe('useMoveWorkoutExercise', () => {
  it('reorders the cache before the write lands', async () => {
    const { order, result } = setup()

    await act(async () => result.current.move(workout(), 'e2', 'up'))

    expect(order()).toEqual(['e2', 'e1'])
  })

  it('writes only the positions that changed', async () => {
    const { result } = setup()

    await act(async () => result.current.move(workout(), 'e2', 'up'))

    expect(reorderWorkoutExercises.mock.calls[0][0]).toEqual([
      { id: 'e2', position: 1 },
      { id: 'e1', position: 2 },
    ])
  })

  it('puts the order back when the write is refused', async () => {
    reorderWorkoutExercises.mockRejectedValue(new Error('offline'))
    const { order, result } = setup()

    await act(async () => result.current.move(workout(), 'e2', 'up'))
    await waitFor(() => expect(result.current.isError).toBe(true))

    expect(order()).toEqual(['e1', 'e2'])
  })

  it('does nothing at the ends of the list, rather than writing a no-op', async () => {
    const { order, result } = setup()

    await act(async () => result.current.move(workout(), 'e1', 'up'))

    expect(reorderWorkoutExercises).not.toHaveBeenCalled()
    expect(order()).toEqual(['e1', 'e2'])
  })
})
