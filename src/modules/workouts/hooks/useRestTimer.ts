import { useCallback, useMemo, useState } from 'react'
import { useNow } from '@/lib/hooks/useNow'
import type { WorkoutDetail } from '../api/types'
import { restCandidate } from '../utils/restCandidate'

const STORAGE_KEY = 'gym-tracker.rest'

/** How long a finished rest stays on screen, so looking up after the set still shows it ran. */
const LINGER_MS = 60_000

/** Skipping or extending a rest is a choice about one set, and only that set. */
type Adjustment = { setId: string; dismissed?: boolean; extra?: number }

function read(): Adjustment | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Adjustment
    return typeof parsed?.setId === 'string' ? parsed : null
  } catch {
    return null
  }
}

function write(adjustment: Adjustment | null) {
  try {
    if (adjustment) localStorage.setItem(STORAGE_KEY, JSON.stringify(adjustment))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Skipping a rest is worth honouring for this session even if it cannot be written down.
  }
}

/**
 * Rest between sets, counted from when the set was completed.
 *
 * Nothing about the countdown is stored: the set's completed_at and the exercise's rest_seconds
 * already say when the rest ends, so it is still right after the phone locks, the tab is closed,
 * or the workout is opened on another device. Storing a copy is what made it losable.
 *
 * Only the reader's adjustments are local -- skipping or extending this one rest is a decision
 * about this device, and costs nothing if it is lost.
 */
export function useRestTimer(workout: WorkoutDetail | null | undefined) {
  const [adjustment, setAdjustment] = useState<Adjustment | null>(read)

  const candidate = useMemo(() => restCandidate(workout), [workout])

  // Ticking only once some set has been completed, so a screen with nothing resting is idle.
  const now = useNow(1000, candidate !== null)

  // An adjustment belongs to the set it was made on: the next set gets a clean rest.
  const mine = candidate && adjustment?.setId === candidate.setId ? adjustment : null

  const total = candidate ? candidate.total + (mine?.extra ?? 0) : 0
  const endsAt = candidate ? candidate.completedAt + total * 1000 : 0
  const remaining = Math.max(0, Math.ceil((endsAt - now) / 1000))

  const visible = candidate !== null && !mine?.dismissed && now < endsAt + LINGER_MS

  const dismiss = useCallback(() => {
    if (!candidate) return
    const next = { setId: candidate.setId, dismissed: true }
    setAdjustment(next)
    write(next)
  }, [candidate])

  const extend = useCallback(
    (bySeconds: number) => {
      if (!candidate) return
      const next = {
        setId: candidate.setId,
        extra: (mine?.extra ?? 0) + bySeconds,
      }
      setAdjustment(next)
      write(next)
    },
    [candidate, mine],
  )

  return {
    rest:
      visible && candidate
        ? { remaining, total, label: candidate.label, done: remaining === 0 }
        : null,
    dismiss,
    extend,
  }
}
