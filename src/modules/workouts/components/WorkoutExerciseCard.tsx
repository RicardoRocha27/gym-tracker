import { ArrowLeftRight, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/vendor/button'
import type { LastPerformance } from '../api/actions/fetchLastPerformance'
import type { SetPatch } from '../api/actions/updateWorkoutSet'
import type { WorkoutExercise, WorkoutSet } from '../api/types'
import { formatPerformance } from '../utils/formatPerformance'
import { WorkoutSetRow } from './WorkoutSetRow'

export function WorkoutExerciseCard({
  exercise,
  index,
  onPatchSet,
  onAddSet,
  onRemoveSet,
  onRemoveExercise,
  onMoveExercise,
  onSubstitute,
  canMoveUp,
  canMoveDown,
  addPending,
  lastPerformance,
  historyKnown,
}: {
  exercise: WorkoutExercise & { workout_sets: WorkoutSet[] }
  index: number
  onPatchSet: (setId: string, patch: SetPatch) => void
  onAddSet: () => void
  onRemoveSet: (setId: string) => void
  onRemoveExercise: () => void
  onMoveExercise: (direction: 'up' | 'down') => void
  onSubstitute: () => void
  canMoveUp: boolean
  canMoveDown: boolean
  addPending: boolean
  lastPerformance?: LastPerformance
  /**
   * Whether history was actually read. Absent history and a failed read are different facts,
   * and treating them alike made the screen claim "first time" whenever the request failed --
   * which is how a missing function looked like a beginner's first session.
   */
  historyKnown: boolean
}) {
  const { t } = useTranslation('workouts')
  const summary = lastPerformance
    ? formatPerformance(lastPerformance.sets, exercise.tracking_format)
    : null

  return (
    <li className="bg-card/50 flex flex-col gap-2 rounded-2xl border border-white/10 p-3">
      <div className="flex items-baseline gap-3 px-1">
        <span className="text-muted-foreground w-5 shrink-0 text-sm font-semibold tabular-nums">
          {index + 1}
        </span>
        <h2 className="min-w-0 flex-1 font-semibold break-words">{exercise.exercise_name}</h2>
        <button
          type="button"
          aria-label={t('moveUp')}
          disabled={!canMoveUp}
          onClick={() => onMoveExercise('up')}
          className="text-muted-foreground hover:text-foreground -my-1 grid size-8 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-25"
        >
          <ChevronUp className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          aria-label={t('moveDown')}
          disabled={!canMoveDown}
          onClick={() => onMoveExercise('down')}
          className="text-muted-foreground hover:text-foreground -my-1 grid size-8 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-25"
        >
          <ChevronDown className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          aria-label={t('removeExercise')}
          onClick={onRemoveExercise}
          className="text-muted-foreground hover:text-destructive -my-1 grid size-8 shrink-0 place-items-center rounded-full transition-colors"
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>

      {/* Beside today's inputs, never above the fold and never a separate screen: the brief's
          point is that it is useful at the moment the set is being entered. Labelled, so it
          cannot be mistaken for what has been logged today.
          Nothing is rendered until history has been read -- saying "first time" on a failed
          request would be stating something untrue with confidence. */}
      {historyKnown && (
        <p className="text-muted-foreground px-1 pl-9 text-xs">
          <span className="font-semibold">{t('lastTime')}: </span>
          {summary ?? t('lastTimeNone')}
        </p>
      )}

      <ol className="flex flex-col gap-1">
        {exercise.workout_sets.map((set, setIndex) => (
          <WorkoutSetRow
            key={set.id}
            set={set}
            index={setIndex}
            trackingFormat={exercise.tracking_format}
            // A set is what an exercise is for, so the last one cannot be removed -- remove
            // the exercise instead.
            canRemove={exercise.workout_sets.length > 1}
            onPatch={(patch) => onPatchSet(set.id, patch)}
            onRemove={() => onRemoveSet(set.id)}
          />
        ))}
      </ol>

      {/* Labelled, and here rather than as a fourth icon in the header: the header is already
          three controls wide before the exercise name gets any room, and a swap arrow is not
          a convention a reader would recognise unlabelled. */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          className="h-10 flex-1 rounded-full"
          disabled={addPending}
          onClick={onAddSet}
        >
          <Plus className="size-4" aria-hidden />
          {t('addSet')}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="h-10 rounded-full"
          onClick={onSubstitute}
        >
          <ArrowLeftRight className="size-4" aria-hidden />
          {t('substitute')}
        </Button>
      </div>
    </li>
  )
}
