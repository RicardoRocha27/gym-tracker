import { supabase } from '@/core/api/supabase'

/** unique_violation: the row is already there, which is the state we were asking for. */
const ALREADY_EXISTS = '23505'

/**
 * A favourite is presence of a row, so the toggle is insert or delete rather than an update.
 *
 * Plain insert, not upsert: PostgREST implements upsert as `insert ... on conflict do
 * update`, which needs the UPDATE privilege -- and the table has nothing to update, it is
 * two foreign keys and a timestamp. Tolerating the duplicate keeps the grant to
 * select/insert/delete and makes a double tap or a retry a no-op either way.
 *
 * user_id comes from the session rather than the caller: RLS would reject anything else, and
 * this saves every call site from knowing that.
 */
export async function setFavourite(exerciseId: string, favourite: boolean) {
  const { data, error: sessionError } = await supabase.auth.getSession()
  if (sessionError) throw sessionError

  const userId = data.session?.user.id
  if (!userId) throw new Error('Cannot change a favourite while signed out')

  if (favourite) {
    const { error } = await supabase
      .from('exercise_favourites')
      .insert({ user_id: userId, exercise_id: exerciseId })
    if (error && error.code !== ALREADY_EXISTS) throw error
    return
  }

  const { error } = await supabase
    .from('exercise_favourites')
    .delete()
    .eq('user_id', userId)
    .eq('exercise_id', exerciseId)
  if (error) throw error
}
