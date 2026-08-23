import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { paths } from '@/core/navigation/routes'
import { useWorkoutHistory } from '../api/queries/useWorkoutHistory'
import { WorkoutHistoryRow } from './WorkoutHistoryRow'

/** The last few workouts, for a surface that is not the history page itself. */
export function RecentWorkouts({ limit = 3 }: { limit?: number }) {
  const { t } = useTranslation('workouts')
  const { workouts, isPending } = useWorkoutHistory()

  if (isPending) {
    return (
      <div className="flex justify-center py-6">
        <Spinner label={t('historyLoading')} />
      </div>
    )
  }

  if (workouts.length === 0) {
    return <p className="text-muted-foreground text-sm">{t('historyEmptyHint')}</p>
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          {t('recentTitle')}
        </h2>
        <Link to={paths.workouts} className="text-primary text-xs font-semibold">
          {t('seeAll')}
        </Link>
      </div>
      <ul className="flex flex-col gap-2">
        {workouts.slice(0, limit).map((workout) => (
          <WorkoutHistoryRow key={workout.id} workout={workout} />
        ))}
      </ul>
    </section>
  )
}
