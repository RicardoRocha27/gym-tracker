import { useCallback, useState } from 'react'
import { signOut } from '../actions'

export function useSignOut() {
  const [pending, setPending] = useState(false)

  const run = useCallback(async () => {
    setPending(true)
    try {
      await signOut()
    } finally {
      setPending(false)
    }
  }, [])

  return { signOut: run, pending }
}
