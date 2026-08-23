import { supabase } from '@/core/api/supabase'

/**
 * Scoped by owner_id as well as id, so this can only ever remove the caller's own exercise --
 * the curated catalogue has a null owner and cannot match.
 */
export async function deleteCustomExercise(id: string) {
  const { data, error: sessionError } = await supabase.auth.getSession()
  if (sessionError) throw sessionError

  const userId = data.session?.user.id
  if (!userId) throw new Error('Cannot delete an exercise while signed out')

  const { error } = await supabase.from('exercises').delete().eq('id', id).eq('owner_id', userId)
  if (error) throw error
}
