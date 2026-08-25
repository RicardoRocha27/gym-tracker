import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useParams } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { Button } from '@/components/vendor/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/vendor/empty'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { paths } from '@/core/navigation/routes'
import { formatDuration } from '@/lib/formatDuration'
import { useSetWorkoutRoutine } from '../api/mutations/useSetWorkoutRoutine'
import { useWorkout } from '../api/queries/useWorkout'
import { useWorkoutPrs } from '../api/queries/useWorkoutPrs'
import { routineState } from '../utils/routineState'
import { summariseWorkout } from '../utils/summariseWorkout'
import { WorkoutPrs } from './WorkoutPrs'

/** What this session contained, for whoever wants to compare it against a plan. */
export type PerformedExercise = {
  exercise_id: string | null
  name: string
  tracking_format: string
  /** One entry per set the session held, carrying the rest that set used. */
  sets: { rest_seconds: number | null }[]
}

/**
 * What a workout amounted to. Read after finishing one, and when looking back at a past one.
 *
 * `renderRoutineSync` is a slot: whether a routine should be brought in line with the session
 * is the routines slice's business, and slices do not import each other. This one only says
 * what happened.
 */
export function WorkoutSummaryPage({
  renderGoalProgress,
  renderRoutineSync,
}: {
  /** Goal progress, which the brief wants read at the moment a workout is finished. */
  renderGoalProgress?: () => ReactNode
  renderRoutineSync?: (props: {
    routineId: string | undefined
    performed: PerformedExercise[]
    /**
     * A routine was created from this session. The workout follows it, because the session a
     * routine was born from belongs to that routine rather than to the plan it left behind.
     */
    onRoutineCreated: (routine: { id: string; name: string }) => void
  }) => ReactNode
}) {
  const { t } = useTranslation('workouts')
  const { workoutId } = useParams()
  // Lost on a reload, which is the safe default: no offer rather than a stale one.
  const justFinished = (useLocation().state as { justFinished?: boolean } | null)?.justFinished
  const { data: workout, isPending, isError } = useWorkout(workoutId)
  const setRoutine = useSetWorkoutRoutine()
  const { data: prs } = useWorkoutPrs(workoutId)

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
  const state = routineState(workout)
  const worked = workout.workout_exercises
    .map((exercise) => ({
      id: exercise.id,
      name: exercise.exercise_name,
      sets: exercise.workout_sets.filter((set) => set.completed_at !== null).length,
    }))
    .filter((exercise) => exercise.sets > 0)

  // Every set the session held, not only the ticked ones. What a routine plans is structure,
  // and a set left unticked on a bad day should not shrink the plan -- nor should a session
  // nobody ticked at all read as a workout containing nothing.
  const performed: PerformedExercise[] = workout.workout_exercises.map((exercise) => ({
    exercise_id: exercise.exercise_id,
    name: exercise.exercise_name,
    tracking_format: exercise.tracking_format,
    sets: exercise.workout_sets.map((set) => ({ rest_seconds: set.rest_seconds })),
  }))

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <p className="text-primary text-sm font-semibold">{t('summaryTitle')}</p>
        <h1 className="text-3xl font-semibold tracking-tight break-words">
          {workout.routine_name ?? t('title')}
        </h1>
        {/* Its own line below the title, the way an archived routine reads: a state the plan is
            in, not a label on this session's name. Nothing recorded here changes with it. */}
        {state && (
          <span className="bg-muted text-muted-foreground mt-1 w-fit rounded-full px-2.5 py-1 text-xs font-medium">
            {state === 'deleted' ? t('routineDeleted') : t('routineChanged')}
          </span>
        )}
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

      <WorkoutPrs prs={prs ?? []} />

      {justFinished && renderGoalProgress?.()}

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

      {justFinished &&
        renderRoutineSync?.({
          routineId: workout.routine_id ?? undefined,
          performed,
          onRoutineCreated: (routine) => setRoutine.mutate({ workoutId: workout.id, routine }),
        })}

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
