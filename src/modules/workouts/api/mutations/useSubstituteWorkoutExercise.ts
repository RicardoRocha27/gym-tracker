import { useMutation, useQueryClient } from '@tanstack/react-query'
import { substituteWorkoutExercise } from '../actions/substituteWorkoutExercise'
import { workoutKeys } from '../keys'

/**
 * Not optimistic. The swap rewrites the exercise's identity and clears its sets across two
 * statements, and guessing that on screen would mean reconciling a guess against whatever the
 * pair of writes actually produced. Picking from the library is a deliberate tap with somewhere
 * to show pending.
 *
 * Last-time performance is read again too: it is keyed by exercise, and the slot is now a
 * different exercise.
 */
export function useSubstituteWorkoutExercise() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: substituteWorkoutExercise,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutKeys.all }),
  })
}
