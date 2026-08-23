import { supabase } from '@/core/api/supabase'
import type { WorkoutStatus } from '../types'

/**
 * Finishing and abandoning are the same write with a different verdict, so they share one
 * action rather than diverging over a single column.
 *
 * completed_at is set only for a completed workout, because the schema ties the two together:
 * a finished workout cannot exist without the time it finished, and an abandoned one has no
 * finish to record.
 */
export async function setWorkoutStatus(id: string, status: Exclude<WorkoutStatus, 'active'>) {
  const { error } = await supabase
    .from('workouts')
    .update({
      status,
      completed_at: status === 'completed' ? new Date().toISOString() : null,
    })
    .eq('id', id)
  if (error) throw error
}
