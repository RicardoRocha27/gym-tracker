import type { Session } from '@supabase/supabase-js'
import { createContext, type ReactNode, useEffect, useState } from 'react'
import { supabase } from '@/core/api/supabase'

export type AuthState =
  | { status: 'loading'; session: null }
  | { status: 'signedIn'; session: Session }
  | { status: 'signedOut'; session: null }

export const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading', session: null })

  useEffect(() => {
    // onAuthStateChange fires INITIAL_SESSION as soon as it subscribes, so it covers the
    // restored-session read too -- a separate getSession() would only race with it.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState(session ? { status: 'signedIn', session } : { status: 'signedOut', session: null })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return <AuthContext value={state}>{children}</AuthContext>
}
