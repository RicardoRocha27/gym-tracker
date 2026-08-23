import { supabase } from '@/core/api/supabase'

export async function deleteWorkoutSet(id: string) {
  const { error } = await supabase.from('workout_sets').delete().eq('id', id)
  if (error) throw error
}
