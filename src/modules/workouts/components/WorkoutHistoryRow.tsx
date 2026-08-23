import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/core/navigation/routes'
import type { WorkoutRecord } from '../api/types'
import { formatDuration } from '../utils/formatDuration'
import { formatWorkoutDate } from '../utils/formatWorkoutDate'
import { routineState } from '../utils/routineState'
import { summariseWorkout } from '../utils/summariseWorkout'

/** One past workout, as much of it as reads at a glance. */
export function WorkoutHistoryRow({ workout }: { workout: WorkoutRecord }) {
  const { t, i18n } = useTranslation('workouts')
  const summary = summariseWorkout(workout)
  const state = routineState(workout)

  const stats = [
    summary.durationSeconds === null ? null : formatDuration(summary.durationSeconds),
    t('summaryVolumeUnit', { volume: summary.volume }),
    t('summarySetCount', { count: summary.setsDone }),
  ].filter(Boolean)

  return (
    <li>
      <Link
        to={`${paths.workouts}/${workout.id}`}
        className="bg-card/60 hover:bg-card flex items-center gap-3 rounded-2xl border border-white/8 px-4 py-3 transition-colors"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-medium">
              {workout.routine_name ?? t('title')}
            </span>
            {/* What the workout recorded is untouched either way. This says only that the plan
                it followed is no longer what it was, so opening the routine is not a surprise. */}
            {state && (
              <span className="bg-muted text-muted-foreground shrink-0 rounded-full px-2 py-0.5 text-[0.625rem] font-medium">
                {state === 'deleted' ? t('routineDeleted') : t('routineChanged')}
              </span>
            )}
          </div>
          <span className="text-muted-foreground text-xs">
            {formatWorkoutDate(workout.started_at, i18n.language)}
          </span>
          <span className="text-muted-foreground text-xs tabular-nums">{stats.join(' · ')}</span>
        </div>
        <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
      </Link>
    </li>
  )
}
