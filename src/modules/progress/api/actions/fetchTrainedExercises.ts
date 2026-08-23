import { supabase } from '@/core/api/supabase'
import type { TrainedExercise } from '../types'

/**
 * The exercises with completed sets behind them, newest first.
 *
 * Not the catalogue: 873 exercises to choose between, when only the handful actually trained
 * has anything to plot.
 */
export async function fetchTrainedExercises(): Promise<TrainedExercise[]> {
  const { data, error } = await supabase.rpc('list_trained_exercises')
  if (error) throw error

  return (data ?? []).flatMap((row) =>
    row.exercise_id
      ? [
          {
            exerciseId: row.exercise_id,
            name: row.exercise_name ?? '',
            trackingFormat: row.tracking_format ?? 'weight_reps',
            sessions: row.sessions ?? 0,
            lastPerformedAt: row.last_performed_at ?? '',
          },
        ]
      : [],
  )
}
