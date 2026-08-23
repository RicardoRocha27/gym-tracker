import { supabase } from '@/core/api/supabase'
import { sortWorkout } from '../../utils/sortWorkout'
import { DETAIL_COLUMNS, type WorkoutDetail } from '../types'

/**
 * One workout by id, whatever its status. What the summary reads after finishing, and what
 * looking back at a past session reads too -- the same rows either way.
 *
 * maybeSingle rather than single: an id that is not yours is not an error to shout about, RLS
 * simply returns nothing.
 */
export async function fetchWorkout(id: string) {
  const { data, error } = await supabase
    .from('workouts')
    .select(DETAIL_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error

  return data ? sortWorkout(data as unknown as WorkoutDetail) : null
}
