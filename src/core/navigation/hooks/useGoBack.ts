import { useCallback } from 'react'
import { useNavigate } from 'react-router'

/**
 * Goes back to wherever the reader came from, falling back to a destination when there is no
 * history to go back to -- a shared link, a refresh, or the first page of a session.
 *
 * A hardcoded link is the wrong tool: an exercise reached from a routine would send the
 * reader to the exercise list, which is not where they were. React Router keeps an index in
 * history state, and a zero index means this entry is the first, so there is nothing behind it.
 */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()

  return useCallback(() => {
    const index = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (index > 0) navigate(-1)
    else navigate(fallback, { replace: true })
  }, [navigate, fallback])
}
