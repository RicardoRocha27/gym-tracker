import { useQuery } from '@tanstack/react-query'
import { fetchTrainedDays } from '../actions/fetchTrainedDays'
import { workoutKeys } from '../keys'

/**
 * Keyed by the span, so paging back a month is cached and paging forward again is instant.
 * Finished workouts do not change, which is why it can be.
 */
export function useTrainedDays({ from, to }: { from: string; to: string }) {
  const query = useQuery({
    queryKey: workoutKeys.days(from, to),
    queryFn: () => fetchTrainedDays({ from, to }),
    staleTime: 5 * 60_000,
  })

  return { ...query, days: query.data ?? [] }
}
