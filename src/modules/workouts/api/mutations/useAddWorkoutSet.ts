import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addWorkoutSet } from '../actions/addWorkoutSet'
import { workoutKeys } from '../keys'

/**
 * Not optimistic: the new row's id and created_at come from the write, and guessing them
 * would mean reconciling a placeholder against the real row. Adding a set is a deliberate tap
 * with a button to show pending on, unlike completing one.
 */
export function useAddWorkoutSet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: workoutKeys.setWrites,

    mutationFn: addWorkoutSet,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutKeys.active }),
  })
}
