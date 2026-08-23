import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/vendor/alert-dialog'
import { Button } from '@/components/vendor/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/vendor/empty'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { paths } from '@/core/navigation/routes'
import { useSetWorkoutStatus } from '../api/mutations/useSetWorkoutStatus'
import { useActiveWorkout } from '../api/queries/useActiveWorkout'
import { countSets } from '../utils/countSets'
import { formatWorkoutSet } from '../utils/formatWorkoutSet'

export function LiveWorkoutPage() {
  const { t } = useTranslation('workouts')
  const navigate = useNavigate()
  const [discarding, setDiscarding] = useState(false)
  const { data: workout, isPending } = useActiveWorkout()
  const status = useSetWorkoutStatus()

  useHideSplash(!isPending)

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('loading')} />
      </div>
    )
  }

  if (!workout) {
    return (
      <Empty className="min-h-[60dvh]">
        <EmptyHeader>
          <EmptyTitle>{t('noneTitle')}</EmptyTitle>
          <EmptyDescription>{t('noneHint')}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild className="h-11 rounded-full">
            <Link to={paths.routines}>{t('goToRoutines')}</Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  const counts = countSets(workout)

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight break-words">
          {workout.routine_name ?? t('title')}
        </h1>
        <p className="text-muted-foreground text-sm tabular-nums">
          {t('setsDone', { done: counts.done, total: counts.total })}
        </p>
      </header>

      {workout.workout_exercises.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t('emptyWorkout')}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {workout.workout_exercises.map((exercise, index) => (
            <li
              key={exercise.id}
              className="bg-card/50 flex flex-col gap-3 rounded-2xl border border-white/10 p-4"
            >
              <div className="flex items-baseline gap-3">
                <span className="text-muted-foreground w-5 shrink-0 text-sm font-semibold tabular-nums">
                  {index + 1}
                </span>
                <h2 className="min-w-0 flex-1 font-semibold break-words">
                  {exercise.exercise_name}
                </h2>
              </div>

              <ul className="flex flex-wrap gap-1.5 pl-8">
                {exercise.workout_sets.map((set, setIndex) => (
                  <li
                    key={set.id}
                    className={
                      set.completed_at
                        ? 'bg-primary/15 text-primary flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm tabular-nums'
                        : 'bg-muted/60 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm tabular-nums'
                    }
                  >
                    <span className="text-xs font-semibold opacity-70">
                      {set.is_warmup ? t('warmupShort') : setIndex + 1}
                    </span>
                    <span>{formatWorkoutSet(set, exercise.tracking_format) ?? t('noTarget')}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}

      {status.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('statusFailed')}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <Button
          size="lg"
          className="h-13 rounded-full"
          disabled={status.isPending}
          onClick={() =>
            status.mutate(
              { id: workout.id, status: 'completed' },
              { onSuccess: () => navigate(paths.routines, { replace: true }) },
            )
          }
        >
          {status.isPending ? t('finishing') : t('finish')}
        </Button>

        <Button
          variant="secondary"
          className="text-destructive hover:text-destructive h-11 rounded-full"
          onClick={() => setDiscarding(true)}
        >
          {t('discard')}
        </Button>
      </div>

      <AlertDialog open={discarding} onOpenChange={setDiscarding}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('discardConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('discardConfirmBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={status.isPending}
              onClick={() =>
                status.mutate(
                  { id: workout.id, status: 'abandoned' },
                  { onSuccess: () => navigate(paths.routines, { replace: true }) },
                )
              }
            >
              {status.isPending ? t('discarding') : t('discard')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
