import { useState } from 'react'
import { ExercisePicker } from '@/modules/exercises/components/ExercisePicker'
import {
  RoutineBuilderForm as _Form,
  AddExerciseButton,
} from '@/modules/routines/components/RoutineBuilderForm'
import { RoutineBuilderPage } from '@/modules/routines/components/RoutineBuilderPage'

void _Form

/**
 * The only place that knows both slices exist. The builder declares a picker-shaped hole and
 * this fills it with the exercise library's own picker, mapping its row onto the shape the
 * routines slice asked for -- so neither slice imports the other.
 */
export function RoutineBuilderRoute() {
  return <RoutineBuilderPage renderPicker={({ onPick }) => <PickerSlot onPick={onPick} />} />
}

function PickerSlot({
  onPick,
}: {
  onPick: (exercise: {
    id: string
    name: string
    tracking_format: string
    default_rest_seconds: number
  }) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <AddExerciseButton onClick={() => setOpen(true)} />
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
