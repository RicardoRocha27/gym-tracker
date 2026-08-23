import { useQuery } from '@tanstack/react-query'
import { fetchWorkoutPrs } from '../actions/fetchWorkoutPrs'
import { workoutKeys } from '../keys'

/** What a finished workout beat. Settled history, so it is read once and left alone. */
export function useWorkoutPrs(workoutId: string | undefined) {
  return useQuery({
    queryKey: [...workoutKeys.all, 'prs', workoutId],
    queryFn: () => fetchWorkoutPrs(workoutId as string),
    enabled: Boolean(workoutId),
    staleTime: Number.POSITIVE_INFINITY,
  })
}
