import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setFavourite } from '../actions/setFavourite'
import { exerciseKeys } from '../keys'
import type { ExerciseListItem } from '../types'

/**
 * Optimistic: the star fills before the request goes out, because waiting on the network to
 * acknowledge a star is the kind of delay that makes an app feel slow.
 *
 * Every cached list is patched, not just the visible one, so switching filters does not
 * reveal a stale star. The snapshots taken in onMutate are what onError restores -- without
 * them a failed toggle would leave the UI claiming something the server never accepted.
 */
export function useToggleFavourite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ exerciseId, favourite }: { exerciseId: string; favourite: boolean }) =>
      setFavourite(exerciseId, favourite),

    onMutate: async ({ exerciseId, favourite }) => {
      // In-flight refetches would land after the patch and undo it.
      await queryClient.cancelQueries({ queryKey: exerciseKeys.all })

      const lists = queryClient.getQueriesData<ExerciseListItem[]>({
        queryKey: exerciseKeys.all,
      })

      for (const [key, list] of lists) {
        if (!list) continue
        queryClient.setQueryData(
          key,
          list.map((exercise) =>
            exercise.id === exerciseId ? { ...exercise, is_favourite: favourite } : exercise,
          ),
        )
      }

      return { lists }
    },

    onError: (_error, _variables, context) => {
      for (const [key, list] of context?.lists ?? []) {
        queryClient.setQueryData(key, list)
      }
    },

    // Whether it succeeded or failed, the server is now the authority -- and a favourites-only
    // list may have gained or lost a row, which no local patch can work out.
    onSettled: () => queryClient.invalidateQueries({ queryKey: exerciseKeys.all }),
  })
}
