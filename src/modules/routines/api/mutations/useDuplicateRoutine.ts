import { useMutation, useQueryClient } from '@tanstack/react-query'
import { routineToDraft } from '../../utils/toDraft'
import { fetchRoutine } from '../actions/fetchRoutine'
import { saveRoutine } from '../actions/saveRoutine'
import { routineKeys } from '../keys'

/**
 * Duplicating needs no SQL of its own: read the routine, turn it into a draft, save it
 * without an id. The transactional function already replaces contents atomically, so a copy
 * is just a save that has never been saved before.
 *
 * The name comes from the caller so it can be translated -- this layer has no business
 * knowing what "copy" is in the reader's language.
 */
export function useDuplicateRoutine() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const routine = await fetchRoutine(id)
      return saveRoutine({ ...routineToDraft(routine), name }, undefined)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: routineKeys.all }),
  })
}
