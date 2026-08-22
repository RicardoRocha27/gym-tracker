import { useCallback, useEffect, useState } from 'react'

/**
 * Renders a long list a slice at a time. The data is already in hand -- this only controls
 * how much of it reaches the DOM, so a phone is not drawing hundreds of cards up front.
 *
 * Resets whenever the total changes, which is what a new filter looks like from here.
 */
export function useIncrementalReveal(total: number, step: number) {
  const [count, setCount] = useState(step)

  useEffect(() => {
    setCount(Math.min(step, total))
  }, [total, step])

  const revealMore = useCallback(
    () => setCount((current) => Math.min(current + step, total)),
    [step, total],
  )

  const revealAll = useCallback(() => setCount(total), [total])

  return { count: Math.min(count, total), hasMore: count < total, revealMore, revealAll }
}
