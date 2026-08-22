import { supabase } from '@/core/api/supabase'

// No redirectTo path of its own: the client is configured with detectSessionInUrl, so it
// claims the PKCE code from whatever URL Google lands on. One less route to keep in sync
// with the dashboard's redirect allowlist.
export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  })
  if (error) throw error
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
