import { useQuery } from '@tanstack/react-query'
import { countWorkoutsBetween } from '../actions/countWorkoutsBetween'
import { goalKeys } from '../keys'

/**
 * Keyed by the span, so paging around a week costs nothing.
 *
 * Read again on every mount, deliberately. The count is shown the moment a workout is finished,
 * and a cached answer would say two of four on the screen that just made it three -- one count
 * of one column is cheaper than being wrong at the only moment anyone is looking.
 */
export function useWorkoutsInWeek({ from, to }: { from: string; to: string }) {
  return useQuery({
    queryKey: goalKeys.workoutsIn(from, to),
    queryFn: () => countWorkoutsBetween({ from, to }),
  })
}
