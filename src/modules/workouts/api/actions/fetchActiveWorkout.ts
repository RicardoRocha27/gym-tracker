import { supabase } from '@/core/api/supabase'
import { sortWorkout } from '../../utils/sortWorkout'
import { DETAIL_COLUMNS, type WorkoutDetail } from '../types'

/**
 * The workout in progress, or null. A partial unique index allows only one per user, so this
 * is a lookup rather than a list -- maybeSingle, because having none is the normal case.
 */
export async function fetchActiveWorkout() {
  const { data, error } = await supabase
    .from('workouts')
    .select(DETAIL_COLUMNS)
    .eq('status', 'active')
    .maybeSingle()
  if (error) throw error

  return data ? sortWorkout(data as unknown as WorkoutDetail) : null
}
