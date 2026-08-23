import { revalidateLogic, useForm } from '@tanstack/react-form'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/vendor/button'
import { Field, FieldError, FieldLabel } from '@/components/vendor/field'
import { Input } from '@/components/vendor/input'
import { NativeSelect } from '@/components/vendor/native-select'
import { Textarea } from '@/components/vendor/textarea'
import { cn } from '@/lib/utils'
import {
  type CustomExerciseInput,
  customExerciseSchema,
  emptyCustomExercise,
  type ValidationMessage,
} from '../schemas'
import { categoryLabelKeys, categoryValues } from '../utils/categories'
import { equipmentLabelKeys, equipmentValues } from '../utils/equipment'
import { muscleGroupLabelKeys } from '../utils/muscleGroupLabels'
import { muscleGroupNames, muscleGroups } from '../utils/muscleGroups'
import { muscleLabelKeys } from '../utils/muscleLabels'
import { trackingFormatLabelKeys, trackingFormatValues } from '../utils/trackingFormats'

type Muscle = CustomExerciseInput['primary_muscles'][number]

/**
 * Zod is the single source of truth: zod 4 implements Standard Schema, so the schema is
 * handed to the form directly with no resolver package in between.
 *
 * revalidateLogic gives the timing that matters -- nothing is flagged until submit, and after
 * that each field revalidates as it changes. Complaining about a name being too short while
 * someone types the second letter is noise; leaving a fixed field marked wrong is worse.
 *
 * Native selects rather than the styled listbox: on a phone they open the platform picker,
 * which is faster one-handed and needs no scroll trapping -- and there are three on one screen.
 */
export function CustomExerciseForm({
  initial = emptyCustomExercise,
  onSave,
  saving,
  saveError,
}: {
  initial?: CustomExerciseInput
  onSave: (input: CustomExerciseInput) => void
  saving: boolean
  saveError: boolean
}) {
  const { t } = useTranslation('exercises')

  const form = useForm({
    defaultValues: initial,
    validationLogic: revalidateLogic({ mode: 'submit', modeAfterSubmission: 'change' }),
    validators: { onDynamic: customExerciseSchema },
    onSubmit: ({ value }) =>
      // Parsed rather than passed through: validation confirms the shape but hands back the
      // raw form state, so the schema's trimming and coercion would otherwise be lost.
      onSave(customExerciseSchema.parse(value)),
  })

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
          <FormField
            label={t('nameLabel')}
            htmlFor="exercise-name"
            errors={field.state.meta.errors}
          >
            <Input
              id="exercise-name"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              placeholder={t('namePlaceholder')}
              aria-invalid={field.state.meta.errors.length > 0}
              autoComplete="off"
            />
          </FormField>
        )}
      </form.Field>

      <form.Field name="primary_muscles">
        {(field) => (
          <FormField label={t('musclesLabel')} errors={field.state.meta.errors}>
            <div className="flex flex-col gap-3">
              {muscleGroupNames.map((group) => (
                <div key={group} className="flex flex-col gap-1.5">
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    {t(muscleGroupLabelKeys[group])}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {muscleGroups[group].map((muscle) => {
                      const selected = field.state.value.includes(muscle)
                      return (
                        <button
                          key={muscle}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            field.handleChange(
                              selected
                                ? field.state.value.filter((m) => m !== muscle)
                                : [...field.state.value, muscle as Muscle],
                            )
                          }
                          className={cn(
                            'rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                            selected
                              ? 'bg-foreground text-background'
                              : 'text-muted-foreground hover:text-foreground bg-white/5',
                          )}
                        >
                          {t(muscleLabelKeys[muscle])}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </FormField>
        )}
      </form.Field>

      <form.Field name="equipment">
        {(field) => (
          <FormField label={t('equipmentLabel')} htmlFor="exercise-equipment">
            <NativeSelect
              id="exercise-equipment"
              value={field.state.value}
              onChange={(event) =>
                field.handleChange(event.target.value as CustomExerciseInput['equipment'])
              }
            >
              {equipmentValues.map((value) => (
                <option key={value} value={value}>
                  {t(equipmentLabelKeys[value])}
                </option>
              ))}
            </NativeSelect>
          </FormField>
        )}
      </form.Field>

      <form.Field name="category">
        {(field) => (
          <FormField label={t('categoryLabel')} htmlFor="exercise-category">
            <NativeSelect
              id="exercise-category"
              value={field.state.value}
              onChange={(event) =>
                field.handleChange(event.target.value as CustomExerciseInput['category'])
              }
            >
              {categoryValues.map((value) => (
                <option key={value} value={value}>
                  {t(categoryLabelKeys[value])}
                </option>
              ))}
            </NativeSelect>
          </FormField>
        )}
      </form.Field>

      <form.Field name="tracking_format">
        {(field) => (
          <FormField label={t('trackingLabel')} htmlFor="exercise-tracking">
            <NativeSelect
              id="exercise-tracking"
              value={field.state.value}
              onChange={(event) =>
                field.handleChange(event.target.value as CustomExerciseInput['tracking_format'])
              }
            >
              {trackingFormatValues.map((value) => (
                <option key={value} value={value}>
                  {t(trackingFormatLabelKeys[value])}
                </option>
              ))}
            </NativeSelect>
          </FormField>
        )}
      </form.Field>

      <form.Field name="default_rest_seconds">
        {(field) => (
          <FormField
            label={t('restLabel')}
            htmlFor="exercise-rest"
            errors={field.state.meta.errors}
          >
            <div className="flex items-center gap-3">
              <Input
                id="exercise-rest"
                type="number"
                inputMode="numeric"
                min={0}
                max={1800}
                value={field.state.value}
                onChange={(event) => field.handleChange(Number(event.target.value))}
                onBlur={field.handleBlur}
                aria-invalid={field.state.meta.errors.length > 0}
                className="w-28"
              />
              <span className="text-muted-foreground text-sm">{t('restUnit')}</span>
            </div>
          </FormField>
        )}
      </form.Field>

      <form.Field name="notes">
        {(field) => (
          <FormField
            label={t('notesLabel')}
            htmlFor="exercise-notes"
            errors={field.state.meta.errors}
          >
            <Textarea
              id="exercise-notes"
              value={field.state.value}
              onChange={(event) => field.handleChange(event.target.value)}
              onBlur={field.handleBlur}
              placeholder={t('notesPlaceholder')}
              rows={4}
              aria-invalid={field.state.meta.errors.length > 0}
            />
          </FormField>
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

/**
 * Standard Schema issues arrive as unknown-shaped objects, so the message is narrowed rather
 * than cast -- an issue without one simply produces no error text.
 */
function firstMessage(errors: readonly unknown[]): ValidationMessage | undefined {
  const first = errors[0]
  if (first && typeof first === 'object' && 'message' in first) {
    const message = (first as { message?: unknown }).message
    if (typeof message === 'string') return message as ValidationMessage
  }
  return undefined
}

/**
 * Renders the first error only. The schema can report several issues for one input, and a
 * list of complaints about a single field is worse than the one that matters.
 */
function FormField({
  label,
  htmlFor,
  errors = [],
  children,
}: {
  label: string
  htmlFor?: string
  errors?: readonly unknown[]
  children: ReactNode
}) {
  const { t } = useTranslation('exercises')
  const message = firstMessage(errors)

  return (
    <Field data-invalid={Boolean(message)}>
      <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
      {children}
      {message && <FieldError>{t(message)}</FieldError>}
    </Field>
  )
}
