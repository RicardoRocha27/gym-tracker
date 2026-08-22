import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchExercises } from '../actions/fetchExercises'
import { exerciseKeys } from '../keys'
import type { ExerciseFilters } from '../types'

export function useExercises(filters: ExerciseFilters) {
  const query = useQuery({
    queryKey: exerciseKeys.list(filters),
    queryFn: () => fetchExercises(filters),
    // Keeps the previous list on screen while a new filter loads, so typing in the search
    // field does not flash an empty state between keystrokes.
    placeholderData: keepPreviousData,
    // The curated catalogue barely changes; not refetching it on every mount keeps the
    // exercises tab instant after the first visit.
    staleTime: 5 * 60_000,
  })

  return { ...query, exercises: query.data ?? [] }
}
