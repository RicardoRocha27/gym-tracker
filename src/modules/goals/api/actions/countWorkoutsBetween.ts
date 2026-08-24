import { supabase } from '@/core/api/supabase'

/**
 * How many workouts were finished in a span.
 *
 * A count, not the rows: a goal asks how many, and head:true means the answer arrives without
 * a body. This reads the workouts table directly rather than through the workouts slice --
 * asking a question of the database is not the same as depending on another feature, and no
 * code crosses between them.
 */
export async function countWorkoutsBetween({ from, to }: { from: string; to: string }) {
  const { count, error } = await supabase
    .from('workouts')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'completed')
    .gte('started_at', from)
    .lt('started_at', to)
  if (error) throw error

  return count ?? 0
}
