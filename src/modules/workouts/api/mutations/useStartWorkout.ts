import { useMutation, useQueryClient } from '@tanstack/react-query'
import { startWorkout } from '../actions/startWorkout'
import { workoutKeys } from '../keys'

export function useStartWorkout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (routineId?: string) => startWorkout(routineId),
    // The active workout is now this one, and history gains nothing until it is finished.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutKeys.all }),
  })
}
