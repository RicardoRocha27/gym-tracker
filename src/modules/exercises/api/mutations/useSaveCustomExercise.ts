import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { CustomExerciseInput } from '../../schemas'
import { saveCustomExercise } from '../actions/saveCustomExercise'
import { exerciseKeys } from '../keys'

/**
 * Not optimistic, unlike favouriting. A new exercise has no id until the server assigns one,
 * and the list is ordered by name, so a local guess would appear in the wrong place and then
 * jump. Waiting for the row is both simpler and less jarring -- and this is a deliberate
 * action with a button to show pending on, not something that must feel instant.
 */
export function useSaveCustomExercise() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ input, id }: { input: CustomExerciseInput; id?: string }) =>
      saveCustomExercise(input, id),
    onSuccess: (exercise) => {
      // Seed the detail cache so navigating straight to the saved exercise shows it at once.
      queryClient.setQueryData(exerciseKeys.detail(exercise.id), exercise)
      return queryClient.invalidateQueries({ queryKey: exerciseKeys.all })
    },
  })
}
