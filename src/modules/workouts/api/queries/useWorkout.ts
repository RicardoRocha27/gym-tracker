import { useQuery } from '@tanstack/react-query'
import { fetchWorkout } from '../actions/fetchWorkout'
import { workoutKeys } from '../keys'

/** One workout by id. A finished workout does not change, so this is left alone once read. */
export function useWorkout(id: string | undefined) {
  return useQuery({
    queryKey: workoutKeys.detail(id as string),
    queryFn: () => fetchWorkout(id as string),
    enabled: Boolean(id),
    staleTime: Number.POSITIVE_INFINITY,
  })
}
