import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { Button } from '@/components/vendor/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/vendor/empty'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { paths } from '@/core/navigation/routes'
import { useWorkout } from '../api/queries/useWorkout'
import { formatDuration } from '../utils/formatDuration'
import { summariseWorkout } from '../utils/summariseWorkout'

/** What a workout amounted to. Read after finishing one, and when looking back at a past one. */
export function WorkoutSummaryPage() {
  const { t } = useTranslation('workouts')
  const { workoutId } = useParams()
  const { data: workout, isPending, isError } = useWorkout(workoutId)

  useHideSplash(!isPending)

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('summaryLoading')} />
      </div>
    )
  }

  if (isError || !workout) {
    return (
      <Empty className="min-h-[60dvh]">
        <EmptyHeader>
          <EmptyTitle>{t('summaryNotFound')}</EmptyTitle>
          <EmptyDescription>{t('summaryNotFoundHint')}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  const summary = summariseWorkout(workout)
  const worked = workout.workout_exercises
    .map((exercise) => ({
      id: exercise.id,
      name: exercise.exercise_name,
      sets: exercise.workout_sets.filter((set) => set.completed_at !== null).length,
    }))
    .filter((exercise) => exercise.sets > 0)

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-primary text-sm font-semibold">{t('summaryTitle')}</p>
        <h1 className="text-3xl font-semibold tracking-tight break-words">
          {workout.routine_name ?? t('title')}
        </h1>
      </header>

      <dl className="grid grid-cols-2 gap-3">
        <Stat
          label={t('summaryDuration')}
          value={
            summary.durationSeconds === null
              ? t('summaryStillRunning')
              : formatDuration(summary.durationSeconds)
          }
        />
        <Stat
          label={t('summaryVolume')}
          value={t('summaryVolumeUnit', { volume: summary.volume })}
        />
        <Stat label={t('summarySets')} value={String(summary.setsDone)} />
        <Stat label={t('summaryReps')} value={String(summary.reps)} />
      </dl>

      {worked.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t('summaryNothingLogged')}</p>
      ) : (
        <section className="flex flex-col gap-3">
          <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            {t('summaryBreakdown')}
          </h2>
          <ul className="flex flex-col gap-2">
            {worked.map((exercise) => (
              <li
                key={exercise.id}
                className="bg-card/60 flex items-center justify-between gap-3 rounded-2xl border border-white/8 px-4 py-3"
              >
                <span className="min-w-0 truncate text-sm font-medium">{exercise.name}</span>
                <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                  {t('summarySetCount', { count: exercise.sets })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Button asChild size="lg" className="h-13 rounded-full">
        <Link to={paths.home} replace>
          {t('summaryDone')}
        </Link>
      </Button>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card/60 flex flex-col gap-1 rounded-2xl border border-white/8 px-4 py-3">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="text-xl font-semibold tabular-nums">{value}</dd>
    </div>
  )
}
