import { supabase } from '@/core/api/supabase'
import type { Database } from '@/generated/database.types'

export type PrKind = 'weight' | 'e1rm' | 'reps' | 'seconds'

export type WorkoutPr = {
  exerciseId: string
  exerciseName: string
  kind: PrKind
  value: number
  previousBest: number
}

type Row = Database['public']['Functions']['get_workout_prs']['Returns'][number]

/**
 * What this session beat. Compared in the database rather than here: the answer needs every
 * earlier set of every exercise in the workout, and downloading a training history to find a
 * maximum is the wrong shape of request.
 *
 * numeric arrives as a string from PostgREST, so the numbers are converted once here rather
 * than at each place that formats one.
 */
export async function fetchWorkoutPrs(workoutId: string): Promise<WorkoutPr[]> {
  const { data, error } = await supabase.rpc('get_workout_prs', { p_workout_id: workoutId })
  if (error) throw error

  return ((data ?? []) as Row[]).flatMap((row) => {
    // Checked before converting: Number(null) is 0, not NaN, so a missing number would
    // otherwise arrive as a record of zero.
    if (!row.exercise_id || row.value == null || row.previous_best == null) return []

    const value = Number(row.value)
    const previousBest = Number(row.previous_best)
    if (Number.isNaN(value) || Number.isNaN(previousBest)) return []

    return [
      {
        exerciseId: row.exercise_id,
        exerciseName: row.exercise_name ?? '',
        kind: row.kind as PrKind,
        value,
        previousBest,
      },
    ]
  })
}
