import { useIsMutating } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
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
import type { PickedExercise } from '../api/actions/addWorkoutExercise'
import { workoutKeys } from '../api/keys'
import { useAddWorkoutExercise } from '../api/mutations/useAddWorkoutExercise'
import { useAddWorkoutSet } from '../api/mutations/useAddWorkoutSet'
import { useDeleteWorkoutExercise } from '../api/mutations/useDeleteWorkoutExercise'
import { useDeleteWorkoutSet } from '../api/mutations/useDeleteWorkoutSet'
import { useMoveWorkoutExercise } from '../api/mutations/useMoveWorkoutExercise'
import { useSetWorkoutStatus } from '../api/mutations/useSetWorkoutStatus'
import { useSubstituteWorkoutExercise } from '../api/mutations/useSubstituteWorkoutExercise'
import { useUpdateWorkoutSet } from '../api/mutations/useUpdateWorkoutSet'
import { useActiveWorkout } from '../api/queries/useActiveWorkout'
import { useLastPerformance } from '../api/queries/useLastPerformance'
import { useElapsed } from '../hooks/useElapsed'
import { useRestTimer } from '../hooks/useRestTimer'
import { countSets } from '../utils/countSets'
import { formatDuration } from '../utils/formatDuration'
import { RestTimerBar } from './RestTimerBar'
import { WorkoutExerciseCard } from './WorkoutExerciseCard'

/**
 * `renderPicker` is a slot, not an import. Choosing an exercise is the library's job and
 * slices do not reach into each other, so app/ fills this hole with the library's own picker.
 */
export function LiveWorkoutPage({
  renderPicker,
  renderSubstitutePicker,
}: {
  renderPicker?: (props: {
    onPick: (exercise: PickedExercise) => void
    pending: boolean
  }) => ReactNode
  /**
   * A second picker, opened against one exercise rather than by a button of its own -- the
   * page decides which slot is being swapped, the library decides what can fill it.
   */
  renderSubstitutePicker?: (props: {
    open: boolean
    onOpenChange: (open: boolean) => void
    onPick: (exercise: PickedExercise) => void
  }) => ReactNode
}) {
  const { t } = useTranslation('workouts')
  const navigate = useNavigate()
  const [discarding, setDiscarding] = useState(false)
  const [removingExerciseId, setRemovingExerciseId] = useState<string | null>(null)
  const [substitutingId, setSubstitutingId] = useState<string | null>(null)
  const [confirmingFinish, setConfirmingFinish] = useState(false)
  const [blockedName, setBlockedName] = useState<string | null>(null)
  const { data: workout, isPending } = useActiveWorkout()
  const status = useSetWorkoutStatus()
  const patchSet = useUpdateWorkoutSet()
  const addSet = useAddWorkoutSet()
  const removeSet = useDeleteWorkoutSet()
  const addExercise = useAddWorkoutExercise()
  const removeExercise = useDeleteWorkoutExercise()
  const moveExercise = useMoveWorkoutExercise()
  const substitute = useSubstituteWorkoutExercise()
  const { data: lastPerformance, isSuccess: historyKnown } = useLastPerformance(workout?.id)
  const rest = useRestTimer(workout)
  const elapsed = useElapsed(workout?.started_at)

  // Finishing reads the workout back by id, and that read is kept forever. If it overtakes a
  // set still being written -- the last number typed before tapping Finish -- the summary
  // would show the workout without it and never look again.
  const savingSets = useIsMutating({ mutationKey: workoutKeys.setWrites }) > 0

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
  const unticked = counts.total - counts.done

  const finish = () =>
    status.mutate(
      { id: workout.id, status: 'completed' },
      {
        onSuccess: () =>
          navigate(`${paths.workouts}/${workout.id}`, {
            replace: true,
            // Marks this as the session that just ended. The summary is also how a past
            // workout is read, and offering to rewrite a routine from one of those would
            // change the plan from a session long finished. Discarding deliberately does not
            // set it: that session did not happen.
            state: { justFinished: true },
          }),
      },
    )

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight break-words">
          {workout.routine_name ?? t('title')}
        </h1>
        <p className="text-muted-foreground flex items-center gap-2 text-sm tabular-nums">
          <span>{formatDuration(elapsed)}</span>
          <span aria-hidden>·</span>
          <span>{t('setsDone', { done: counts.done, total: counts.total })}</span>
        </p>
      </header>

      {workout.workout_exercises.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t('emptyWorkout')}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {workout.workout_exercises.map((exercise, index) => (
            <WorkoutExerciseCard
              key={exercise.id}
              exercise={exercise}
              index={index}
              addPending={addSet.isPending}
              historyKnown={historyKnown}
              lastPerformance={
                exercise.exercise_id ? lastPerformance?.[exercise.exercise_id] : undefined
              }
              onPatchSet={(setId, patch) => patchSet.mutate({ setId, patch })}
              onRemoveSet={(setId) => removeSet.mutate(setId)}
              canMoveUp={index > 0}
              canMoveDown={index < workout.workout_exercises.length - 1}
              onMoveExercise={(direction) => moveExercise.move(workout, exercise.id, direction)}
              onSubstitute={() => {
                // A completed set records work that was done on this exercise, so the slot can
                // only be swapped while it is still a plan. Explained rather than disabled: a
                // control that does nothing teaches nobody why.
                if (exercise.workout_sets.some((set) => set.completed_at !== null)) {
                  setBlockedName(exercise.exercise_name)
                } else {
                  setSubstitutingId(exercise.id)
                }
              }}
              onRemoveExercise={() => {
                // Nothing logged yet means nothing to lose, so it just goes.
                if (exercise.workout_sets.some((set) => set.completed_at !== null)) {
                  setRemovingExerciseId(exercise.id)
                } else {
                  removeExercise.mutate(exercise.id)
                }
              }}
              onAddSet={() =>
                addSet.mutate({
                  workoutExerciseId: exercise.id,
                  position: exercise.workout_sets.length + 1,
                  // Seeded from the last set, which is usually what the next one is.
                  seed: exercise.workout_sets.at(-1) ?? undefined,
                })
              }
            />
          ))}
        </ol>
      )}

      {renderPicker?.({
        pending: addExercise.isPending,
        onPick: (exercise) =>
          addExercise.mutate({
            workoutId: workout.id,
            exercise,
            position: workout.workout_exercises.length + 1,
          }),
      })}

      {renderSubstitutePicker?.({
        open: substitutingId !== null,
        onOpenChange: (open) => !open && setSubstitutingId(null),
        onPick: (exercise) => {
          if (substitutingId) {
            substitute.mutate({ workoutExerciseId: substitutingId, exercise })
          }
          setSubstitutingId(null)
        },
      })}

      {(addExercise.isError ||
        removeExercise.isError ||
        moveExercise.isError ||
        substitute.isError) && (
        <p role="alert" className="text-destructive text-sm">
          {t('exerciseFailed')}
        </p>
      )}

      {(patchSet.isError || removeSet.isError || addSet.isError) && (
        <p role="alert" className="text-destructive text-sm">
          {t('setFailed')}
        </p>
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
          disabled={status.isPending || savingSets}
          onClick={() => (unticked > 0 ? setConfirmingFinish(true) : finish())}
        >
          {status.isPending || savingSets ? t('finishing') : t('finish')}
        </Button>

        <Button
          variant="secondary"
          className="text-destructive hover:text-destructive h-11 rounded-full"
          onClick={() => setDiscarding(true)}
        >
          {t('discard')}
        </Button>
      </div>

      {rest.rest && (
        <RestTimerBar
          remaining={rest.rest.remaining}
          total={rest.rest.total}
          label={rest.rest.label}
          done={rest.rest.done}
          onExtend={() => rest.extend(30)}
          onDismiss={rest.dismiss}
        />
      )}

      {/* Finishing is the one action here that cannot be taken back: an abandoned set cannot
          be ticked afterwards. Asked only when there is something to lose, so a workout done
          as planned is still one tap. */}
      <AlertDialog open={confirmingFinish} onOpenChange={setConfirmingFinish}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('finishConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('finishConfirmBody', { count: unticked })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmingFinish(false)
                finish()
              }}
            >
              {t('finishAnyway')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={blockedName !== null}
        onOpenChange={(open) => !open && setBlockedName(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('substituteBlockedTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('substituteBlockedBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setBlockedName(null)}>
              {t('understood')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={removingExerciseId !== null}
        onOpenChange={(open) => !open && setRemovingExerciseId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('removeExerciseConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('removeExerciseConfirmBody')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (removingExerciseId) removeExercise.mutate(removingExerciseId)
                setRemovingExerciseId(null)
              }}
            >
              {t('removeExerciseConfirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
                  {
                    // Back where the workout was started from. A discarded session has nothing
                    // to summarise, and the summary would congratulate the reader on finishing
                    // the thing they just threw away.
                    onSuccess: () => navigate(paths.routines, { replace: true }),
                  },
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
