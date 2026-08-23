import type { Database } from '@/generated/database.types'
import type { MuscleGroup } from '../utils/muscleGroups'

export type Exercise = Database['public']['Tables']['exercises']['Row']
export type ExerciseCategory = Database['public']['Enums']['exercise_category']

export type ExerciseListItem = Pick<
  Exercise,
  | 'id'
  | 'name'
  | 'category'
  | 'equipment'
  | 'primary_muscles'
  | 'images'
  | 'tracking_format'
  | 'level'
  | 'owner_id'
  | 'default_rest_seconds'
> & { is_favourite: boolean }

export type ExerciseFilters = {
  search: string
  muscleGroup: MuscleGroup | null
  equipment: string | null
  category: ExerciseCategory | null
  favouritesOnly: boolean
  /**
   * Only the user's own exercises. RLS already limits visible rows to the curated catalogue
   * plus the caller's own, so a non-null owner is exactly "mine" -- no user id needed in the
   * query.
   */
  customOnly: boolean
}

export const emptyFilters: ExerciseFilters = {
  search: '',
  muscleGroup: null,
  equipment: null,
  category: null,
  favouritesOnly: false,
  customOnly: false,
}

const BASE_COLUMNS =
  'id, name, category, equipment, primary_muscles, images, tracking_format, level, owner_id, default_rest_seconds'

/**
 * Favourites are embedded rather than fetched separately and merged in the browser: one
 * request, one cache entry, and the join happens where there is an index. RLS restricts the
 * embedded rows to the current user, so the array is empty or holds exactly their row --
 * which is the whole of `is_favourite`.
 *
 * `!inner` turns the embed into an inner join, which is how a favourites-only filter is
 * expressed; a left join would return every exercise with an empty array.
 */
export function listColumns(favouritesOnly: boolean) {
  const join = favouritesOnly
    ? 'exercise_favourites!inner(user_id)'
    : 'exercise_favourites(user_id)'
  return `${BASE_COLUMNS}, ${join}`
}
