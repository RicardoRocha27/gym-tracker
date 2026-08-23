import { useNow } from '@/lib/hooks/useNow'

/**
 * Seconds since a timestamp, ticking while `live`.
 *
 * Read off the clock rather than counted, for the same reason the rest is: a phone that slept
 * for ten minutes should come back ten minutes later, not where it left off.
 */
export function useElapsed(since: string | null | undefined, live = true) {
  const startedAt = since ? Date.parse(since) : Number.NaN
  const now = useNow(1000, live && !Number.isNaN(startedAt))

  if (Number.isNaN(startedAt)) return 0

  return Math.max(0, Math.floor((now - startedAt) / 1000))
}
