import { supabase } from '@/core/api/supabase'

// The trailing slash matters. Supabase's allowlist patterns are globs like
// `http://host:5173/**`, and `window.location.origin` has no path separator, so a bare
// origin never matches -- Supabase then silently falls back to the dashboard's Site URL.
// That went unnoticed on localhost because the fallback happens to be localhost.
//
// No dedicated callback route: the client is configured with detectSessionInUrl, so it
// claims the PKCE code from whatever URL it lands on.
export async function signInWithGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/` },
  })
  if (error) throw error
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}
