import { useQuery } from '@tanstack/react-query'
import { fetchTrainedExercises } from '../actions/fetchTrainedExercises'
import { progressKeys } from '../keys'

export function useTrainedExercises() {
  const query = useQuery({
    queryKey: progressKeys.trained,
    queryFn: fetchTrainedExercises,
    // Changes only when a workout is finished, which is not something this screen does.
    staleTime: 5 * 60_000,
  })

  return { ...query, exercises: query.data ?? [] }
}
