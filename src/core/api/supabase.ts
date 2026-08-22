import { createClient } from '@supabase/supabase-js'
import { env } from '@/core/config/env'
import type { Database } from '@/generated/database.types'

export const supabase = createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // The Google redirect comes back with the session in the URL; let the client claim it.
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
})
