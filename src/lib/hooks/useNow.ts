import { useEffect, useState } from 'react'

/**
 * The current time, re-rendering on an interval. Generic: it knows nothing about what is being
 * timed.
 *
 * Anything counting down should derive its value from this rather than decrementing a stored
 * number. A counter that subtracts one per tick loses whatever time passed while the tab was
 * asleep -- and a phone locking mid-rest is exactly when that happens.
 */
export function useNow(intervalMs = 1000, enabled = true) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!enabled) return

    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs, enabled])

  return now
}
