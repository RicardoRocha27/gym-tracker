import { revalidateLogic, useForm } from '@tanstack/react-form'
import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/vendor/button'
import { Field, FieldError, FieldLabel } from '@/components/vendor/field'
import { Input } from '@/components/vendor/input'
import { NativeSelect } from '@/components/vendor/native-select'
import { Textarea } from '@/components/vendor/textarea'
import {
  emptyRoutineDraft,
  newExerciseDraft,
  type PickedExercise,
  type RoutineDraft,
  routineDraftSchema,
  type ValidationMessage,
} from '../schemas'
import { dayLabelKeys } from '../utils/dayLabels'
import { RoutineExerciseEditor } from './RoutineExerciseEditor'

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const

/**
 * The exercise picker is passed in rather than imported. A routine is built out of exercises,
 * but the two are separate slices, so this one declares the hole and its shape and app/ --
 * the only layer allowed to know both exist -- fills it.
 */
export function RoutineBuilderForm({
  initial = emptyRoutineDraft,
  onSave,
  saving,
  saveError,
  renderPicker,
}: {
  initial?: RoutineDraft
  onSave: (draft: RoutineDraft) => void
  saving: boolean
  saveError: boolean
  renderPicker: (props: { onPick: (exercise: PickedExercise) => void }) => React.ReactNode
}) {
  const { t } = useTranslation('routines')

  const form = useForm({
    defaultValues: initial,
    validationLogic: revalidateLogic({ mode: 'submit', modeAfterSubmission: 'change' }),
    validators: { onDynamic: routineDraftSchema },
    onSubmit: ({ value }) => onSave(routineDraftSchema.parse(value)),
  })

  const message = (errors: readonly unknown[]) => {
    const first = errors[0]
    if (first && typeof first === 'object' && 'message' in first) {
      const text = (first as { message?: unknown }).message
      if (typeof text === 'string') return t(text as ValidationMessage)
    }
    return undefined
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
      className="flex flex-col gap-6"
    >
      <form.Field name="name">
        {(field) => (
          <Field data-invalid={field.state.meta.errors.length > 0}>
            <FieldLabel htmlFor="routine-name">{t('nameLabel')}</FieldLabel>
            <Input
              id="routine-name"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              placeholder={t('namePlaceholder')}
              aria-invalid={field.state.meta.errors.length > 0}
              autoComplete="off"
            />
            {message(field.state.meta.errors) && (
              <FieldError>{message(field.state.meta.errors)}</FieldError>
            )}
          </Field>
        )}
      </form.Field>

      <form.Field name="description">
        {(field) => (
          <Field data-invalid={field.state.meta.errors.length > 0}>
            <FieldLabel htmlFor="routine-description">{t('descriptionLabel')}</FieldLabel>
            <Textarea
              id="routine-description"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              placeholder={t('descriptionPlaceholder')}
              rows={2}
            />
            {message(field.state.meta.errors) && (
              <FieldError>{message(field.state.meta.errors)}</FieldError>
            )}
          </Field>
        )}
      </form.Field>

      <form.Field name="target_day">
        {(field) => (
          <Field>
            <FieldLabel htmlFor="routine-day">{t('dayLabel')}</FieldLabel>
            <NativeSelect
              id="routine-day"
              value={field.state.value ?? ''}
              onChange={(event) =>
                field.handleChange(event.target.value === '' ? null : Number(event.target.value))
              }
            >
              <option value="">{t('anyDay')}</option>
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  {t(dayLabelKeys[day])}
                </option>
              ))}
            </NativeSelect>
          </Field>
        )}
      </form.Field>

      <form.Field name="exercises" mode="array">
        {(field) => (
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-semibold">{t('exercisesLabel')}</h2>
              <span className="text-muted-foreground text-sm tabular-nums">
                {field.state.value.length}
              </span>
            </div>

            {field.state.value.length === 0 && (
              <p className="text-muted-foreground text-sm">{t('noExercisesYet')}</p>
            )}

            {field.state.value.map((exercise, index) => (
              <RoutineExerciseEditor
                key={exercise.uid}
                exercise={exercise}
                index={index}
                count={field.state.value.length}
                onChange={(next) => field.replaceValue(index, next)}
                onRemove={() => field.removeValue(index)}
                onMove={(to) => field.moveValue(index, to)}
              />
            ))}

            {message(field.state.meta.errors) && (
              <p className="text-destructive text-sm">{message(field.state.meta.errors)}</p>
            )}

            {renderPicker({ onPick: (picked) => field.pushValue(newExerciseDraft(picked)) })}
          </div>
        )}
      </form.Field>

      {saveError && (
        <p role="alert" className="text-destructive text-sm">
          {t('saveFailed')}
        </p>
      )}

      <Button type="submit" size="lg" disabled={saving} className="h-13 rounded-full">
        {saving ? t('saving') : t('save')}
      </Button>
    </form>
  )
}

/** Rendered by app/ into the picker slot, so the trigger lives with the form's styling. */
export function AddExerciseButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation('routines')

  return (
    <Button type="button" variant="secondary" className="h-11 rounded-full" onClick={onClick}>
      <Plus className="size-4" aria-hidden />
      {t('addExercise')}
    </Button>
  )
}
