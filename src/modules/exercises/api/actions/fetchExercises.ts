import { supabase } from '@/core/api/supabase'
import { escapeLikePattern } from '../../utils/escapeLikePattern'
import { muscleGroups } from '../../utils/muscleGroups'
import { type ExerciseFilters, type ExerciseListItem, listColumns } from '../types'

/**
 * The select string is built at runtime, which defeats supabase-js's type inference -- it
 * parses only literal selects. Stating the row shape here is the one cast that buys back,
 * and it is checked against ExerciseListItem by the Omit.
 */
type FavouriteJoinRow = Omit<ExerciseListItem, 'is_favourite'> & {
  exercise_favourites: { user_id: string }[] | null
}

/**
 * Filtering runs in Postgres -- the trigram index on name is what makes search cheap.
 *
 * The whole matching set comes back in one request rather than a page at a time: jump-to-
 * letter scrolls through rows, so they have to exist. 873 rows of these columns is ~190 kB
 * raw. How much of it reaches the DOM is a rendering concern, handled by the page.
 */
export async function fetchExercises(filters: ExerciseFilters) {
  let query = supabase.from('exercises').select(listColumns(filters.favouritesOnly))

  const search = filters.search.trim()
  if (search) query = query.ilike('name', `%${escapeLikePattern(search)}%`)
  if (filters.muscleGroup) {
    query = query.overlaps('primary_muscles', [...muscleGroups[filters.muscleGroup]])
  }
  if (filters.equipment) query = query.eq('equipment', filters.equipment)
  if (filters.customOnly) query = query.not('owner_id', 'is', null)
  if (filters.category) query = query.eq('category', filters.category)

  // Awaited rather than returned: the Supabase builder is a PromiseLike, and the query
  // cache wants a real Promise. Ordering by name is what makes the letter headings
  // contiguous.
  const { data, error } = await query.order('name')
  if (error) throw error

  // The embed's only job is presence: collapse it so nothing downstream deals in join rows.
  return ((data ?? []) as unknown as FavouriteJoinRow[]).map(
    ({ exercise_favourites, ...exercise }) => ({
      ...exercise,
      is_favourite: (exercise_favourites ?? []).length > 0,
    }),
  )
}
