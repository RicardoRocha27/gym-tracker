import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteCustomExercise } from '../actions/deleteCustomExercise'
import { exerciseKeys } from '../keys'

export function useDeleteCustomExercise() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteCustomExercise(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: exerciseKeys.detail(id) })
      return queryClient.invalidateQueries({ queryKey: exerciseKeys.all })
    },
  })
}
