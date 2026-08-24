import { useTranslation } from 'react-i18next'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { WeeklyGoalCard } from '@/modules/goals/components/WeeklyGoalCard'
import { useWorkoutHistory } from '@/modules/workouts/api/queries/useWorkoutHistory'
import { RecentWorkouts } from '@/modules/workouts/components/RecentWorkouts'
import { TrainingCalendar } from '@/modules/workouts/components/TrainingCalendar'

/**
 * Composed here rather than owned by a slice: home is where features are gathered, and no
 * slice should decide what else appears on it.
 *
 * The history query is read here only to hold the boot splash until there is something to
 * show. Two loaders in a row was the thing to avoid, and TanStack serves both readers from
 * one request.
 */
export function HomeRoute() {
  const { t } = useTranslation('navigation')
  const { isPending } = useWorkoutHistory()

  useHideSplash(!isPending)

  return (
    <div className="flex flex-col gap-5 p-6">
      {/* min-h-11 matches the tabs whose title shares a row with size-11 actions, so the
          heading sits at the same height whether or not a page has any. */}
      <div className="flex min-h-11 items-center">
        <h1 className="text-3xl font-semibold tracking-tight">{t('home')}</h1>
      </div>
      <WeeklyGoalCard />
      <TrainingCalendar />
      <RecentWorkouts />
    </div>
  )
}
