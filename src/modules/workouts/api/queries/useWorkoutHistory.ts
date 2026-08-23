import { useInfiniteQuery } from '@tanstack/react-query'
import { fetchWorkouts, HISTORY_PAGE_SIZE } from '../actions/fetchWorkouts'
import { workoutKeys } from '../keys'

/**
 * Finished workouts, oldest pages fetched as the reader scrolls.
 *
 * The cursor is the last workout's started_at. A short page means the end, so there is no
 * count to keep in step with what has been read.
 */
export function useWorkoutHistory() {
  const query = useInfiniteQuery({
    queryKey: workoutKeys.history,
    queryFn: ({ pageParam }: { pageParam: string | undefined }) =>
      fetchWorkouts({ before: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.length < HISTORY_PAGE_SIZE ? undefined : lastPage.at(-1)?.started_at,
  })

  return { ...query, workouts: query.data?.pages.flat() ?? [] }
}
