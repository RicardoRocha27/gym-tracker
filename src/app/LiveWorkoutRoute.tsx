import { useState } from 'react'
import { ExercisePicker } from '@/modules/exercises/components/ExercisePicker'
import type { PickedExercise } from '@/modules/workouts/api/actions/addWorkoutExercise'
import { AddWorkoutExerciseButton } from '@/modules/workouts/components/AddWorkoutExerciseButton'
import { LiveWorkoutPage } from '@/modules/workouts/components/LiveWorkoutPage'

/**
 * The only place that knows both slices exist. The workout declares a picker-shaped hole and
 * this fills it with the exercise library's own picker, mapping its row onto the shape the
 * workouts slice asked for -- so neither slice imports the other.
 */
export function LiveWorkoutRoute() {
  return (
    <LiveWorkoutPage
      renderPicker={({ onPick, pending }) => <PickerSlot onPick={onPick} pending={pending} />}
      renderSubstitutePicker={({ open, onOpenChange, onPick }) => (
        <ExercisePicker
          open={open}
          onOpenChange={onOpenChange}
          onPick={(exercise) =>
            onPick({
              id: exercise.id,
              name: exercise.name,
              tracking_format: exercise.tracking_format,
              default_rest_seconds: exercise.default_rest_seconds,
            })
          }
        />
      )}
    />
  )
}

function PickerSlot({
  onPick,
  pending,
}: {
  onPick: (exercise: PickedExercise) => void
  pending: boolean
}) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <AddWorkoutExerciseButton onClick={() => setOpen(true)} pending={pending} />
      <ExercisePicker
        open={open}
        onOpenChange={setOpen}
        onPick={(exercise) =>
          onPick({
            id: exercise.id,
            name: exercise.name,
            tracking_format: exercise.tracking_format,
            default_rest_seconds: exercise.default_rest_seconds,
          })
        }
      />
    </>
  )
}
