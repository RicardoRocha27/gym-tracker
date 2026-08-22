import { useQuery } from '@tanstack/react-query'
import { fetchExercise } from '../actions/fetchExercise'
import { exerciseKeys } from '../keys'

export function useExercise(id: string | undefined) {
  return useQuery({
    queryKey: exerciseKeys.detail(id ?? ''),
    queryFn: () => fetchExercise(id as string),
    enabled: Boolean(id),
  })
}
