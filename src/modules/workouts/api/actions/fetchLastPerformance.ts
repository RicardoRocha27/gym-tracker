import { supabase } from '@/core/api/supabase'

export type PerformedSet = {
  weight: number | null
  reps: number | null
  seconds: number | null
  is_warmup: boolean
}

export type LastPerformance = { performedAt: string; sets: PerformedSet[] }

/**
 * Keyed by exercise id, because that is how the screen reads it: each exercise card asks what
 * happened last time for its own exercise. Returning a list would make every card scan it.
 */
export async function fetchLastPerformance(workoutId: string) {
  const { data, error } = await supabase.rpc('get_last_performance', {
    p_workout_id: workoutId,
  })
  if (error) throw error

  const byExercise: Record<string, LastPerformance> = {}

  for (const row of data ?? []) {
    if (!row.exercise_id || !row.performed_at) continue
    byExercise[row.exercise_id] = {
      performedAt: row.performed_at,
      sets: (row.sets ?? []) as unknown as PerformedSet[],
    }
  }

  return byExercise
}
