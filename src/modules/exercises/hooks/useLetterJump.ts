import { useCallback, useEffect, useState } from 'react'

export const letterAnchorId = (initial: string) => `exercise-letter-${initial}`

/**
 * Scrolls to a letter's heading. Navigation, not filtering: nothing leaves the list, so the
 * reader can still scroll back above where they landed.
 *
 * A letter with nothing under it resolves to the next one that has something -- the
 * catalogue has no X, and landing on Y beats a tap that does nothing.
 *
 * `revealAll` runs first because a far heading may not be rendered yet. It batches with the
 * target update into one render, so by the time the effect runs the heading exists.
 */
export function useLetterJump(revealAll: () => void, availableInitials: readonly string[]) {
  const [target, setTarget] = useState<string | null>(null)

  const jumpTo = useCallback(
    (initial: string | null) => {
      if (initial === null) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      const resolved = [...availableInitials].sort().find((candidate) => candidate >= initial)
      if (!resolved) return

      revealAll()
      setTarget(resolved)
    },
    [availableInitials, revealAll],
  )

  useEffect(() => {
    if (!target) return

    document
      .getElementById(letterAnchorId(target))
      ?.scrollIntoView({ block: 'start', behavior: 'smooth' })
    setTarget(null)
  }, [target])

  return jumpTo
}
