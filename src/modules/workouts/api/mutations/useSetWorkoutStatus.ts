import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setWorkoutStatus } from '../actions/setWorkoutStatus'
import { workoutKeys } from '../keys'
import type { WorkoutStatus } from '../types'

export function useSetWorkoutStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Exclude<WorkoutStatus, 'active'> }) =>
      setWorkoutStatus(id, status),
    // There is no longer an active workout, and history has gained one.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutKeys.all }),
  })
}
