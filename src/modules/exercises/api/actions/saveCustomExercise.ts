import { supabase } from '@/core/api/supabase'
import type { CustomExerciseInput } from '../../schemas'
import type { Exercise } from '../types'

/**
 * Creates or updates one of the user's own exercises.
 *
 * owner_id comes from the session, never the caller: RLS rejects anything else, and taking
 * it as an argument would invite a call site to pass the wrong one. The update is scoped by
 * owner_id as well as id -- belt and braces over the policy, and it makes the intent legible
 * without reading the migration.
 */
export async function saveCustomExercise(input: CustomExerciseInput, id?: string) {
  const { data, error: sessionError } = await supabase.auth.getSession()
  if (sessionError) throw sessionError

  const userId = data.session?.user.id
  if (!userId) throw new Error('Cannot save an exercise while signed out')

  if (id) {
    const { data: updated, error } = await supabase
      .from('exercises')
      .update(input)
      .eq('id', id)
      .eq('owner_id', userId)
      .select()
      .single()
    if (error) throw error
    return updated as Exercise
  }

  const { data: created, error } = await supabase
    .from('exercises')
    .insert({ ...input, owner_id: userId })
    .select()
    .single()
  if (error) throw error
  return created as Exercise
}
