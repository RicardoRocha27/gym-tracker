import { supabase } from '@/core/api/supabase'
import { LIST_COLUMNS, type RoutineListItem } from '../types'

type CountRow = { routine_exercises: { count: number }[] | null }

/**
 * Archived routines are hidden by default rather than deleted, so a plan the user has
 * stopped following is recoverable.
 *
 * Ordered by (position, created_at): position is user-controlled and not unique, so the
 * timestamp keeps ties stable instead of letting rows swap between reads.
 */
export async function fetchRoutines(includeArchived = false) {
  let query = supabase.from('routines').select(LIST_COLUMNS)
  if (!includeArchived) query = query.is('archived_at', null)

  const { data, error } = await query
    // Active routines first: with archived included, interleaving them by position would bury
    // a current plan among abandoned ones.
    .order('archived_at', { ascending: true, nullsFirst: true })
    .order('position', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw error

  // PostgREST returns an aggregate as a one-element array; collapse it so nothing downstream
  // deals in count rows.
  return ((data ?? []) as unknown as (RoutineListItem & CountRow)[]).map(
    ({ routine_exercises, ...routine }) => ({
      ...routine,
      exercise_count: routine_exercises?.[0]?.count ?? 0,
    }),
  )
}
