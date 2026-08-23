import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/core/navigation/routes'
import type { WorkoutDetail } from '../api/types'
import { formatDuration } from '../utils/formatDuration'
import { formatWorkoutDate } from '../utils/formatWorkoutDate'
import { summariseWorkout } from '../utils/summariseWorkout'

/** One past workout, as much of it as reads at a glance. */
export function WorkoutHistoryRow({ workout }: { workout: WorkoutDetail }) {
  const { t, i18n } = useTranslation('workouts')
  const summary = summariseWorkout(workout)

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
          <span className="truncate text-sm font-medium">{workout.routine_name ?? t('title')}</span>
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
