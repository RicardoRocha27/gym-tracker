import { supabase } from '@/core/api/supabase'
import { sortWorkout } from '../../utils/sortWorkout'
import { RECORD_COLUMNS, type WorkoutRecord } from '../types'

export const HISTORY_PAGE_SIZE = 20

/**
 * Finished workouts, newest first, a page at a time.
 *
 * Paged by started_at rather than by offset: history only grows, and an offset shifts under
 * you when a workout is finished between requests.
 *
 * Sets come along with each workout, which is what lets the list show volume and set counts
 * from the same summary the detail page uses. Twenty workouts of sets is a few hundred small
 * rows -- cheaper than a second aggregate query, and it means one shape of workout data
 * everywhere rather than two.
 *
 * Abandoned workouts are left out. Discarding one is saying it did not happen.
 *
 * The routine is embedded so a row can say whether the plan it followed still exists, or has
 * been edited since -- a query per row would be a request per workout on the way down a list.
 */
export async function fetchWorkouts({ before }: { before?: string } = {}) {
  let query = supabase
    .from('workouts')
    .select(RECORD_COLUMNS)
    .eq('status', 'completed')
    .order('started_at', { ascending: false })
    .limit(HISTORY_PAGE_SIZE)

  if (before) query = query.lt('started_at', before)

  const { data, error } = await query
  if (error) throw error

  return ((data ?? []) as unknown as WorkoutRecord[]).map(sortWorkout)
}
