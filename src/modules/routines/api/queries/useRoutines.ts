import { useQuery } from '@tanstack/react-query'
import { fetchRoutines } from '../actions/fetchRoutines'
import { routineKeys } from '../keys'

export function useRoutines(includeArchived = false) {
  const query = useQuery({
    queryKey: routineKeys.list(includeArchived),
    queryFn: () => fetchRoutines(includeArchived),
  })

  return { ...query, routines: query.data ?? [] }
}
