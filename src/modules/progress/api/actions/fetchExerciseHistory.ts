import { supabase } from '@/core/api/supabase'
import type { ExercisePoint } from '../types'

/** numeric arrives as a string from PostgREST, so every figure is converted once, here. */
const num = (value: string | number | null) => (value == null ? null : Number(value))

/** One exercise across every session that trained it, oldest first. */
export async function fetchExerciseHistory(exerciseId: string): Promise<ExercisePoint[]> {
  const { data, error } = await supabase.rpc('get_exercise_history', {
    p_exercise_id: exerciseId,
  })
  if (error) throw error

  return (data ?? []).flatMap((row) =>
    row.workout_id && row.performed_at
      ? [
          {
            workoutId: row.workout_id,
            performedAt: row.performed_at,
            bestWeight: num(row.best_weight),
            bestE1rm: num(row.best_e1rm),
            bestReps: num(row.best_reps),
            bestSeconds: num(row.best_seconds),
            volume: num(row.volume) ?? 0,
            sets: row.sets ?? 0,
          },
        ]
      : [],
  )
}
