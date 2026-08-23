import { useMutation, useQueryClient } from '@tanstack/react-query'
import { removeExercise } from '../../utils/patchActiveWorkout'
import { deleteWorkoutExercise } from '../actions/deleteWorkoutExercise'
import { workoutKeys } from '../keys'
import type { WorkoutDetail } from '../types'

/**
 * Optimistic, so the card leaves as it is confirmed and comes back whole if the write is
 * refused -- the snapshot carries its sets, which the delete cascade would otherwise have
 * taken with it.
 */
export function useDeleteWorkoutExercise() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (exerciseId: string) => deleteWorkoutExercise(exerciseId),

    onMutate: async (exerciseId) => {
      await queryClient.cancelQueries({ queryKey: workoutKeys.active })
      const previous = queryClient.getQueryData<WorkoutDetail | null>(workoutKeys.active)

      if (previous) {
        queryClient.setQueryData(workoutKeys.active, removeExercise(previous, exerciseId))
      }

      return { previous }
    },

    onError: (_error, _exerciseId, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(workoutKeys.active, context.previous)
      }
    },
  })
}
