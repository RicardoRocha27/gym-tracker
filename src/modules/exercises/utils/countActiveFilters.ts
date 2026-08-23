import type { ExerciseFilters } from '../api/types'

/**
 * How many filters are narrowing the list. The search term is excluded: it has its own
 * visible field, so counting it would make the button claim a filter the reader cannot see
 * in the panel.
 */
export function countActiveFilters(filters: ExerciseFilters) {
  return [
    filters.favouritesOnly,
    filters.customOnly,
    filters.muscleGroup !== null,
    filters.equipment !== null,
    filters.category !== null,
  ].filter(Boolean).length
}
