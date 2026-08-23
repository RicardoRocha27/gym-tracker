import { supabase } from '@/core/api/supabase'
import { DETAIL_COLUMNS, type RoutineDetail } from '../types'

/**
 * The whole routine in one request. PostgREST does not order embedded rows, so exercises and
 * their sets are sorted here -- by position with created_at as the tiebreaker, matching how
 * the list reads.
 */
export async function fetchRoutine(id: string) {
  const { data, error } = await supabase
    .from('routines')
    .select(DETAIL_COLUMNS)
    .eq('id', id)
    .single()
  if (error) throw error

  const routine = data as unknown as RoutineDetail
  const byPosition = <T extends { position: number; created_at: string }>(a: T, b: T) =>
    a.position - b.position || a.created_at.localeCompare(b.created_at)

  return {
    ...routine,
    routine_exercises: [...routine.routine_exercises].sort(byPosition).map((exercise) => ({
      ...exercise,
      routine_sets: [...exercise.routine_sets].sort(byPosition),
    })),
  }
}
