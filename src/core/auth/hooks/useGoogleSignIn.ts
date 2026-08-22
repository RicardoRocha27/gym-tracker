import { useCallback, useState } from 'react'
import { signInWithGoogle } from '../actions'

/**
 * Holds the sign-in attempt's state so the component stays markup. Returns the error
 * object rather than a message: what to *show* is the caller's decision, and Supabase's
 * own message is English and too technical to put in front of a user.
 */
export function useGoogleSignIn() {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const signIn = useCallback(async () => {
    setPending(true)
    setError(null)
    try {
      // On success the browser leaves for Google, so pending is never cleared here.
      await signInWithGoogle()
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error('Google sign-in failed'))
      setPending(false)
    }
  }, [])

  return { signIn, pending, error }
}
