import { useQuery } from '@tanstack/react-query'
import { fetchLastPerformance } from '../actions/fetchLastPerformance'
import { workoutKeys } from '../keys'

/**
 * History does not change while a workout is in progress, so this is fetched once and left
 * alone -- logging a set must not trigger a refetch of what happened last time.
 */
export function useLastPerformance(workoutId: string | undefined) {
  return useQuery({
    queryKey: [...workoutKeys.all, 'last-performance', workoutId],
    queryFn: () => fetchLastPerformance(workoutId as string),
    enabled: Boolean(workoutId),
    staleTime: Number.POSITIVE_INFINITY,
  })
}
