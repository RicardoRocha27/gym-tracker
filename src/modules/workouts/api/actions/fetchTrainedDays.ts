import { supabase } from '@/core/api/supabase'

export type TrainedDay = { workoutId: string; startedAt: string; routineName: string | null }

/**
 * The workouts in a span of time, as little of each as a calendar needs.
 *
 * Two columns and a name, not the workout with its sets: a month grid marks days and opens one
 * of them, and a month of nested sets to draw thirty dots is a download nobody reads.
 */
export async function fetchTrainedDays({ from, to }: { from: string; to: string }) {
  const { data, error } = await supabase
    .from('workouts')
    .select('id, started_at, routine_name')
    .eq('status', 'completed')
    .gte('started_at', from)
    .lte('started_at', to)
    .order('started_at')
  if (error) throw error

  return (data ?? []).map(
    (row): TrainedDay => ({
      workoutId: row.id,
      startedAt: row.started_at,
      routineName: row.routine_name,
    }),
  )
}
