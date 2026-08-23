import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/vendor/button'
import type { SetPatch } from '../api/actions/updateWorkoutSet'
import type { WorkoutExercise, WorkoutSet } from '../api/types'
import { WorkoutSetRow } from './WorkoutSetRow'

export function WorkoutExerciseCard({
  exercise,
  index,
  onPatchSet,
  onAddSet,
  onRemoveSet,
  addPending,
}: {
  exercise: WorkoutExercise & { workout_sets: WorkoutSet[] }
  index: number
  onPatchSet: (setId: string, patch: SetPatch) => void
  onAddSet: () => void
  onRemoveSet: (setId: string) => void
  addPending: boolean
}) {
  const { t } = useTranslation('workouts')

  return (
    <li className="bg-card/50 flex flex-col gap-2 rounded-2xl border border-white/10 p-3">
      <div className="flex items-baseline gap-3 px-1">
        <span className="text-muted-foreground w-5 shrink-0 text-sm font-semibold tabular-nums">
          {index + 1}
        </span>
        <h2 className="min-w-0 flex-1 font-semibold break-words">{exercise.exercise_name}</h2>
      </div>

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

      <Button
        type="button"
        variant="secondary"
        className="h-10 rounded-full"
        disabled={addPending}
        onClick={onAddSet}
      >
        <Plus className="size-4" aria-hidden />
        {t('addSet')}
      </Button>
    </li>
  )
}
