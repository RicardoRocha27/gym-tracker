import { parseAsBoolean, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs'
import { useCallback, useMemo } from 'react'
import type { ExerciseCategory, ExerciseFilters } from '../api/types'
import { muscleGroupNames } from '../utils/muscleGroups'

const CATEGORIES = [
  'strength',
  'stretching',
  'plyometrics',
  'powerlifting',
  'olympic_weightlifting',
  'strongman',
  'cardio',
] as const satisfies readonly ExerciseCategory[]

// parseAsStringLiteral is what makes an edited URL safe: a value outside the list reads as
// null rather than reaching the query, so ?muscle=tentacles is simply ignored.
const parsers = {
  q: parseAsString.withDefault(''),
  muscle: parseAsStringLiteral(muscleGroupNames),
  equipment: parseAsString,
  category: parseAsStringLiteral(CATEGORIES),
  fav: parseAsBoolean.withDefault(false),
  mine: parseAsBoolean.withDefault(false),
}

/**
 * Filters live in the URL, not in component state: the back button works, a filtered list
 * is a link you can send yourself, and there is no second copy to fall out of sync.
 */
export function useExerciseFilters() {
  const [query, setQuery] = useQueryStates(parsers, {
    // Typing must not push a history entry per keystroke.
    history: 'replace',
  })

  const filters: ExerciseFilters = useMemo(
    () => ({
      search: query.q,
      muscleGroup: query.muscle,
      equipment: query.equipment,
      category: query.category,
      favouritesOnly: query.fav,
      customOnly: query.mine,
    }),
    [query],
  )

  const setFilters = useCallback(
    (patch: Partial<ExerciseFilters>) => {
      setQuery({
        ...('search' in patch ? { q: patch.search } : {}),
        ...('muscleGroup' in patch ? { muscle: patch.muscleGroup } : {}),
        ...('equipment' in patch ? { equipment: patch.equipment } : {}),
        ...('category' in patch ? { category: patch.category } : {}),
        ...('favouritesOnly' in patch ? { fav: patch.favouritesOnly || null } : {}),
        ...('customOnly' in patch ? { mine: patch.customOnly || null } : {}),
      })
    },
    [setQuery],
  )

  /** null clears the whole group in one write. */
  const clear = useCallback(() => setQuery(null), [setQuery])

  const isFiltered =
    filters.search !== '' ||
    filters.muscleGroup !== null ||
    filters.equipment !== null ||
    filters.category !== null ||
    filters.favouritesOnly ||
    filters.customOnly

  return { filters, setFilters, clear, isFiltered }
}
