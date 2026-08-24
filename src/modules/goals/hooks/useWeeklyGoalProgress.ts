import { useMemo } from 'react'
import { useSaveWeeklyGoal } from '../api/mutations/useSaveWeeklyGoal'
import { useSetGoalPaused } from '../api/mutations/useSetGoalPaused'
import { useWeeklyGoal } from '../api/queries/useWeeklyGoal'
import { useWorkoutsInWeek } from '../api/queries/useWorkoutsInWeek'
import { daysLeftInWeek, weekRange } from '../utils/weekRange'

/**
 * This week against the weekly target.
 *
 * The week is computed once per render pass and passed down, so the count query is keyed by a
 * stable span rather than by a clock that moves between two calls.
 */
export function useWeeklyGoalProgress(now = new Date()) {
  const range = useMemo(() => weekRange(now), [now])

  const { data: goal, isPending: goalPending } = useWeeklyGoal()
  const { data: done = 0, isPending: countPending } = useWorkoutsInWeek(range)
  const save = useSaveWeeklyGoal()
  const pause = useSetGoalPaused()

  const paused = Boolean(goal?.pausedAt)
  const target = goal?.target ?? 0
  const remaining = Math.max(0, target - done)

  return {
    goal,
    paused,
    done,
    target,
    remaining,
    met: target > 0 && done >= target,
    /** Capped at one: exceeding a target is worth saying, but not worth a bar running off. */
    fraction: target > 0 ? Math.min(1, done / target) : 0,
    daysLeft: daysLeftInWeek(now),
    isPending: goalPending || countPending,
    saving: save.isPending || pause.isPending,
    isError: save.isError || pause.isError,

    setTarget: (next: number) => save.mutate(next),
    setPaused: (next: boolean) => {
      if (goal) pause.mutate({ id: goal.id, paused: next })
    },
  }
}
