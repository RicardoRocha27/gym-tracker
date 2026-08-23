import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setRoutineArchived } from '../actions/setRoutineArchived'
import { routineKeys } from '../keys'

export function useArchiveRoutine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, archived }: { id: string; archived: boolean }) =>
      setRoutineArchived(id, archived),
    // Both lists change: the routine leaves one and joins the other.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: routineKeys.all }),
  })
}
