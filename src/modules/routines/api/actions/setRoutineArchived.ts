import { supabase } from '@/core/api/supabase'

/**
 * Archiving is a timestamp, not a flag: knowing when a plan was set aside is worth more than
 * knowing only that it was, and it makes un-archiving a matter of clearing it.
 */
export async function setRoutineArchived(id: string, archived: boolean) {
  const { error } = await supabase
    .from('routines')
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq('id', id)
  if (error) throw error
}
