import { supabase } from '@/core/api/supabase'

/**
 * Sets or revises the weekly target.
 *
 * An upsert on the one-per-kind index, so revising is the same write as setting and there is
 * never a second answer to the same question. Saving a target also resumes a paused goal: the
 * reader is stating what they intend to do this week.
 */
export async function saveWeeklyGoal(target: number) {
  const { data: user } = await supabase.auth.getUser()
  const userId = user.user?.id
  if (!userId) throw new Error('not signed in')

  const { error } = await supabase.from('goals').upsert(
    {
      user_id: userId,
      kind: 'workout_count' as const,
      period: 'week' as const,
      target,
      paused_at: null,
    },
    { onConflict: 'user_id,kind,period' },
  )
  if (error) throw error
}
