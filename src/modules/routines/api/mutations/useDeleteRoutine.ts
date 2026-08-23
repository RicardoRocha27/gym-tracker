import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteRoutine } from '../actions/deleteRoutine'
import { routineKeys } from '../keys'

export function useDeleteRoutine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteRoutine(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: routineKeys.detail(id) })
      return queryClient.invalidateQueries({ queryKey: routineKeys.all })
    },
  })
}
