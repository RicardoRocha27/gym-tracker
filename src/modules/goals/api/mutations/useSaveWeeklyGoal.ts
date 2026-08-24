import { useMutation, useQueryClient } from '@tanstack/react-query'
import { saveWeeklyGoal } from '../actions/saveWeeklyGoal'
import { goalKeys } from '../keys'

export function useSaveWeeklyGoal() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (target: number) => saveWeeklyGoal(target),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: goalKeys.all }),
  })
}
