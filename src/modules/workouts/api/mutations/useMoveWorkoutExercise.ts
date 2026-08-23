import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { Move } from '../../utils/moveExercise'
import { moveExercise } from '../../utils/moveExercise'
import { reorderWorkoutExercises } from '../actions/reorderWorkoutExercises'
import { workoutKeys } from '../keys'
import type { WorkoutDetail } from '../types'

/**
 * Optimistic, and it has to be: the reader taps an arrow expecting the card to move, and a
 * round trip on gym wifi would leave it sitting still long enough to tap again.
 *
 * The reordered workout is computed before the mutation runs rather than inside onMutate,
 * because the write needs the same two positions and onMutate cannot hand anything to
 * mutationFn.
 *
 * No invalidate on success: the server agreed with what is already on screen, and refetching
 * mid-session would reorder rows under the reader's thumb.
 */
export function useMoveWorkoutExercise() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (move: Move) => reorderWorkoutExercises(move.positions),

    onMutate: async (move: Move) => {
      await queryClient.cancelQueries({ queryKey: workoutKeys.active })
      const previous = queryClient.getQueryData<WorkoutDetail | null>(workoutKeys.active)

      queryClient.setQueryData(workoutKeys.active, move.workout)

      return { previous }
    },

    onError: (_error, _move, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(workoutKeys.active, context.previous)
      }
    },
  })

  return {
    ...mutation,
    /** No-op at the ends of the list, so the caller does not repeat that rule. */
    move: (workout: WorkoutDetail, exerciseId: string, direction: 'up' | 'down') => {
      const moved = moveExercise(workout, exerciseId, direction)
      if (moved) mutation.mutate(moved)
    },
  }
}
