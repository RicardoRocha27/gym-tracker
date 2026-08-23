import { useQuery } from '@tanstack/react-query'
import { fetchRoutine } from '../actions/fetchRoutine'
import { routineKeys } from '../keys'

export function useRoutine(id: string | undefined) {
  return useQuery({
    queryKey: routineKeys.detail(id ?? ''),
    queryFn: () => fetchRoutine(id as string),
    enabled: Boolean(id),
  })
}
