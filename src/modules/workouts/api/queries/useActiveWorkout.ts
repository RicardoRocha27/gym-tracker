import { useQuery } from '@tanstack/react-query'
import { fetchActiveWorkout } from '../actions/fetchActiveWorkout'
import { workoutKeys } from '../keys'

export function useActiveWorkout() {
  return useQuery({
    queryKey: workoutKeys.active,
    queryFn: fetchActiveWorkout,
  })
}
