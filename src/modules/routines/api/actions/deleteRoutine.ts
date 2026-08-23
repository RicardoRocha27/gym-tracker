import { supabase } from '@/core/api/supabase'

/** The routine's exercises and sets go with it, by cascade. */
export async function deleteRoutine(id: string) {
  const { error } = await supabase.from('routines').delete().eq('id', id)
  if (error) throw error
}
