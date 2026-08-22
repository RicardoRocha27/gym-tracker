import { supabase } from '@/core/api/supabase'
import type { Exercise } from '../types'

export async function fetchExercise(id: string) {
  const { data, error } = await supabase.from('exercises').select('*').eq('id', id).single()
  if (error) throw error
  return data as Exercise
}
