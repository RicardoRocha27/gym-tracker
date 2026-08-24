import { supabase } from '@/core/api/supabase'
import type { WeeklyGoal } from '../types'

/** The weekly workout goal, or null when none has been set. */
export async function fetchWeeklyGoal(): Promise<WeeklyGoal | null> {
  const { data, error } = await supabase
    .from('goals')
    .select('id, target, paused_at')
    .eq('kind', 'workout_count')
    .eq('period', 'week')
    .maybeSingle()
  if (error) throw error

  return data ? { id: data.id, target: data.target, pausedAt: data.paused_at } : null
}
