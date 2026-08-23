import { useQuery } from '@tanstack/react-query'
import { fetchExerciseHistory } from '../actions/fetchExerciseHistory'
import { progressKeys } from '../keys'

export function useExerciseHistory(exerciseId: string | undefined) {
  const query = useQuery({
    queryKey: progressKeys.history(exerciseId ?? ''),
    queryFn: () => fetchExerciseHistory(exerciseId as string),
    enabled: Boolean(exerciseId),
    staleTime: 5 * 60_000,
  })

  return { ...query, points: query.data ?? [] }
}
