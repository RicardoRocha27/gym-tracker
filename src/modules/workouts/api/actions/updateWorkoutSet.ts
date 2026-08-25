import { supabase } from '@/core/api/supabase'
import type { WorkoutSet } from '../types'

/** What a set row lets the reader change while logging. */
export type SetPatch = Partial<
  Pick<
    WorkoutSet,
    'weight' | 'reps' | 'seconds' | 'rpe' | 'is_warmup' | 'completed_at' | 'notes' | 'rest_seconds'
  >
>

export async function updateWorkoutSet(id: string, patch: SetPatch) {
  const { error } = await supabase.from('workout_sets').update(patch).eq('id', id)
  if (error) throw error
}
