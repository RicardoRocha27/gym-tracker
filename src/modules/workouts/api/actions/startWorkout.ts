import { v7 as uuidv7 } from 'uuid'
import { supabase } from '@/core/api/supabase'

/** Raised when a workout is already in progress, so the caller can offer to resume it. */
export const ALREADY_IN_PROGRESS = '23505'

export type StartWorkoutError = { code?: string }

/**
 * The id is generated here, not by the server. That is what makes a retry after a timeout
 * return the workout that was already created instead of a second one -- the function
 * recognises the id and hands the same workout back.
 */
export async function startWorkout(routineId?: string) {
  const workoutId = uuidv7()

  const { data, error } = await supabase.rpc('start_workout', {
    p_workout_id: workoutId,
    p_routine_id: routineId ?? undefined,
  })
  if (error) throw error

  return data as string
}
