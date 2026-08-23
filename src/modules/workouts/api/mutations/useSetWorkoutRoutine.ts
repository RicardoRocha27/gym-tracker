import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setWorkoutRoutine } from '../actions/setWorkoutRoutine'
import { workoutKeys } from '../keys'

/** Both the workout's own page and the list name its routine, so both are read again. */
export function useSetWorkoutRoutine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      workoutId,
      routine,
    }: {
      workoutId: string
      routine: { id: string; name: string }
    }) => setWorkoutRoutine(workoutId, routine),

    onSuccess: (_data, { workoutId }) => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.detail(workoutId) })
      return queryClient.invalidateQueries({ queryKey: workoutKeys.history })
    },
  })
}
