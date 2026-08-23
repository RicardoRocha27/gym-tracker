import { supabase } from '@/core/api/supabase'

/** Its sets go with it, by the cascade on workout_sets. */
export async function deleteWorkoutExercise(id: string) {
  const { error } = await supabase.from('workout_exercises').delete().eq('id', id)
  if (error) throw error
}
