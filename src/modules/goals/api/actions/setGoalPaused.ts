import { supabase } from '@/core/api/supabase'

/**
 * Puts a goal on hold, or takes it off hold.
 *
 * Paused rather than deleted: injuries, travel and plan changes are the brief's own examples,
 * and none of them mean the target was wrong.
 */
export async function setGoalPaused({ id, paused }: { id: string; paused: boolean }) {
  const { error } = await supabase
    .from('goals')
    .update({ paused_at: paused ? new Date().toISOString() : null })
    .eq('id', id)
  if (error) throw error
}
