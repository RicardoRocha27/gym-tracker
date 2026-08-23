import { supabase } from '@/core/api/supabase'

/**
 * Points a finished workout at a routine created from it, name and all.
 *
 * The exercises, sets and numbers are not touched: they are the record of what happened and
 * nothing may rewrite them. Only the link and the displayed name follow, because a session
 * that a routine was born from belongs to that routine rather than to the plan it left behind.
 *
 * Deliberately narrow. Nothing else in the app changes a workout's routine, and a workout must
 * never drift onto a routine the reader did not ask for.
 */
export async function setWorkoutRoutine(id: string, routine: { id: string; name: string }) {
  const { error } = await supabase
    .from('workouts')
    .update({ routine_id: routine.id, routine_name: routine.name })
    .eq('id', id)
  if (error) throw error
}
