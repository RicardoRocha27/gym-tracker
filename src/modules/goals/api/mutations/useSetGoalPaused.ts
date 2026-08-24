import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setGoalPaused } from '../actions/setGoalPaused'
import { goalKeys } from '../keys'

export function useSetGoalPaused() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: setGoalPaused,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: goalKeys.all }),
  })
}
