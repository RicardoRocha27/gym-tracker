import { supabase } from '@/core/api/supabase'
import { escapeLikePattern } from '../../utils/escapeLikePattern'
import { muscleGroups } from '../../utils/muscleGroups'
import { type ExerciseFilters, type ExerciseListItem, LIST_COLUMNS } from '../types'

/**
 * Filtering runs in Postgres -- the trigram index on name is what makes search cheap.
 *
 * The whole matching set comes back in one request rather than a page at a time: jump-to-
 * letter scrolls through rows, so they have to exist. 873 rows of these columns is ~190 kB
 * raw. How much of it reaches the DOM is a rendering concern, handled by the page.
 */
export async function fetchExercises(filters: ExerciseFilters) {
  let query = supabase.from('exercises').select(LIST_COLUMNS)

  const search = filters.search.trim()
  if (search) query = query.ilike('name', `%${escapeLikePattern(search)}%`)
  if (filters.muscleGroup) {
    query = query.overlaps('primary_muscles', [...muscleGroups[filters.muscleGroup]])
  }
  if (filters.equipment) query = query.eq('equipment', filters.equipment)
  if (filters.category) query = query.eq('category', filters.category)

  // Awaited rather than returned: the Supabase builder is a PromiseLike, and the query
  // cache wants a real Promise. Ordering by name is what makes the letter headings
  // contiguous.
  const { data, error } = await query.order('name')
  if (error) throw error
  return (data ?? []) as ExerciseListItem[]
}
