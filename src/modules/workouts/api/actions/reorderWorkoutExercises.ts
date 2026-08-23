import { supabase } from '@/core/api/supabase'

/**
 * Writes new positions for the rows that moved.
 *
 * One update per row, in parallel. There is no unique constraint on (workout_id, position), so
 * two rows briefly holding the same number is harmless -- and a swap only ever moves two.
 *
 * Not a transaction. If one update lands and the other does not, two exercises share a
 * position and the created_at tiebreaker decides between them: the order looks unchanged
 * rather than wrong, and the next move fixes it.
 */
export async function reorderWorkoutExercises(positions: { id: string; position: number }[]) {
  const results = await Promise.all(
    positions.map(({ id, position }) =>
      supabase.from('workout_exercises').update({ position }).eq('id', id),
    ),
  )

  const failed = results.find((result) => result.error)
  if (failed?.error) throw failed.error
}
