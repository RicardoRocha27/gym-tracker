import { useMemo, useState } from 'react'
import type { TrainedDay } from '../api/actions/fetchTrainedDays'
import { useTrainedDays } from '../api/queries/useTrainedDays'
import {
  localDayKey,
  monthGrid,
  monthRange,
  shiftMonth,
  workoutDayKey,
} from '../utils/calendarDays'

/**
 * The month on screen, and which of its days were trained.
 *
 * Month state is local rather than in the URL: paging through months is browsing, not a place
 * to return to, and it would put a history entry behind every arrow tap.
 */
export function useTrainingCalendar(today = new Date()) {
  const [{ year, month }, setMonth] = useState({
    year: today.getFullYear(),
    month: today.getMonth() + 1,
  })

  const range = useMemo(() => monthRange(year, month), [year, month])
  const { days, isPending } = useTrainedDays(range)

  const weeks = useMemo(() => monthGrid(year, month), [year, month])

  // A day can hold more than one workout, so each is a list rather than a flag.
  const byDay = useMemo(() => {
    const map = new Map<string, TrainedDay[]>()

    for (const day of days) {
      const key = workoutDayKey(day.startedAt)
      if (!key) continue
      map.set(key, [...(map.get(key) ?? []), day])
    }

    return map
  }, [days])

  const trainedThisMonth = weeks.flat().filter((cell) => cell.inMonth && byDay.has(cell.key)).length

  return {
    year,
    month,
    weeks,
    byDay,
    trainedThisMonth,
    isPending,
    todayKey: localDayKey(today),
    // The current month is as far forward as there is anything to see.
    canGoForward:
      year < today.getFullYear() || (year === today.getFullYear() && month < today.getMonth() + 1),
    goBack: () => setMonth((current) => shiftMonth(current.year, current.month, -1)),
    goForward: () => setMonth((current) => shiftMonth(current.year, current.month, 1)),
  }
}
