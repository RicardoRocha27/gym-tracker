import { useTranslation } from 'react-i18next'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { useWorkoutHistory } from '@/modules/workouts/api/queries/useWorkoutHistory'
import { RecentWorkouts } from '@/modules/workouts/components/RecentWorkouts'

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
    <div className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t('home')}</h1>
      <RecentWorkouts />
    </div>
  )
}
