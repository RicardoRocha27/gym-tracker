import { ChevronRight, Dumbbell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { paths } from '@/core/navigation/routes'
import { useActiveWorkout } from '../api/queries/useActiveWorkout'

/**
 * A persistent way back into a workout in progress. Without it the only route back is
 * remembering which routine it started from, and an unfinished workout blocks starting
 * another -- so it has to be reachable from anywhere.
 *
 * Hidden on the workout screen itself, where it would point at the page already open.
 */
export function ActiveWorkoutBanner() {
  const { t } = useTranslation('workouts')
  const { pathname } = useLocation()
  const { data: active } = useActiveWorkout()

  if (!active || pathname === paths.workout) return null

  return (
    <Link
      to={paths.workout}
      className="bg-primary/12 border-primary/30 text-foreground flex items-center gap-3 border-b px-6 py-2.5 text-sm"
    >
      <Dumbbell className="text-primary size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 truncate font-medium">
        {active.routine_name ?? t('inProgress')}
      </span>
      <span className="text-primary shrink-0 font-semibold">{t('resume')}</span>
      <ChevronRight className="text-primary size-4 shrink-0" aria-hidden />
    </Link>
  )
}
