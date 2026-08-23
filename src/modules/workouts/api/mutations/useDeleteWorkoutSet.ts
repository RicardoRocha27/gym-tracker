import { useMutation, useQueryClient } from '@tanstack/react-query'
import { removeSet } from '../../utils/patchActiveWorkout'
import { deleteWorkoutSet } from '../actions/deleteWorkoutSet'
import { workoutKeys } from '../keys'
import type { WorkoutDetail } from '../types'

/**
 * Optimistic, so a removed row leaves at once and comes back if the write is refused. The
 * rows below it shift up either way, which is why the snapshot restores the whole workout
 * rather than re-inserting the set.
 */
export function useDeleteWorkoutSet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: workoutKeys.setWrites,

    mutationFn: (setId: string) => deleteWorkoutSet(setId),

    onMutate: async (setId) => {
      await queryClient.cancelQueries({ queryKey: workoutKeys.active })
      const previous = queryClient.getQueryData<WorkoutDetail | null>(workoutKeys.active)

      if (previous) queryClient.setQueryData(workoutKeys.active, removeSet(previous, setId))

      return { previous }
    },

    onError: (_error, _setId, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(workoutKeys.active, context.previous)
      }
    },
  })
}
