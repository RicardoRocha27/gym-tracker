import { supabase } from '@/core/api/supabase'
import { sortWorkout } from '../../utils/sortWorkout'
import { RECORD_COLUMNS, type WorkoutRecord } from '../types'

/**
 * One workout by id, whatever its status. What the summary reads after finishing, and what
 * looking back at a past session reads too -- the same rows either way.
 *
 * maybeSingle rather than single: an id that is not yours is not an error to shout about, RLS
 * simply returns nothing.
 *
 * The current routine comes too, so the page can say whether the plan this session followed
 * still exists -- the same thing a history row says, read the same way.
 */
export async function fetchWorkout(id: string) {
  const { data, error } = await supabase
    .from('workouts')
    .select(RECORD_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  if (error) throw error

  return data ? sortWorkout(data as unknown as WorkoutRecord) : null
}
