import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addWorkoutExercise } from '../actions/addWorkoutExercise'
import { workoutKeys } from '../keys'

/**
 * Not optimistic, for the same reason adding a set is not: the rows come back from the write,
 * and a placeholder would have to be reconciled against them. Picking an exercise is a
 * deliberate action with somewhere to show pending.
 */
export function useAddWorkoutExercise() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addWorkoutExercise,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutKeys.active }),
  })
}
