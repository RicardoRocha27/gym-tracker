import { useMutation, useQueryClient } from '@tanstack/react-query'
import { patchSet } from '../../utils/patchActiveWorkout'
import { type SetPatch, updateWorkoutSet } from '../actions/updateWorkoutSet'
import { workoutKeys } from '../keys'
import type { WorkoutDetail } from '../types'

/**
 * Optimistic, and this is the one that has to be. Marking a set complete between sets is the
 * action the whole product is judged on -- waiting for a round trip on gym wifi is exactly
 * the delay the brief rules out.
 *
 * The snapshot in onMutate is what onError restores. Without it a failed write would leave the
 * screen claiming a set was logged when the server never accepted it, which is worse than a
 * slow tick.
 *
 * No invalidate on success: the server agreed with what is already on screen, and refetching
 * a workout mid-session would reorder rows under the reader's thumb.
 */
export function useUpdateWorkoutSet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: workoutKeys.setWrites,

    mutationFn: ({ setId, patch }: { setId: string; patch: SetPatch }) =>
      updateWorkoutSet(setId, patch),

    onMutate: async ({ setId, patch }) => {
      await queryClient.cancelQueries({ queryKey: workoutKeys.active })
      const previous = queryClient.getQueryData<WorkoutDetail | null>(workoutKeys.active)

      if (previous) {
        queryClient.setQueryData(workoutKeys.active, patchSet(previous, setId, patch))
      }

      return { previous }
    },

    onError: (_error, _variables, context) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(workoutKeys.active, context.previous)
      }
    },
  })
}
