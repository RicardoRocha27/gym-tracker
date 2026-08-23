import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { RoutineDraft } from '../../schemas'
import { saveRoutine } from '../actions/saveRoutine'
import { routineKeys } from '../keys'

/**
 * Not optimistic: a new routine has no id until the function returns one, and the saved shape
 * is whatever the transaction produced rather than what the draft guessed. A builder with a
 * Save button already has somewhere to show pending.
 */
export function useSaveRoutine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ draft, id }: { draft: RoutineDraft; id?: string }) => saveRoutine(draft, id),
    onSuccess: (routineId) => {
      // The contents were replaced, so the cached detail is stale in a way no patch can fix.
      queryClient.removeQueries({ queryKey: routineKeys.detail(routineId) })
      return queryClient.invalidateQueries({ queryKey: routineKeys.all })
    },
  })
}
