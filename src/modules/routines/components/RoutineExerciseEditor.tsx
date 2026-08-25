import { ChevronDown, ChevronUp, Plus, Trash2, X } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { NumberField } from '@/components/molecules/NumberField'
import { RestField } from '@/components/molecules/RestField'
import { Button } from '@/components/vendor/button'
import { Textarea } from '@/components/vendor/textarea'
import { cn } from '@/lib/utils'
import { newSet, type RoutineExerciseDraft, type RoutineSetDraft } from '../schemas'
import { setInputsFor } from '../utils/setInputs'

/**
 * Markup only. Every change is handed up as a whole exercise, so the form owns the draft and
 * this component owns none of it -- which is what keeps reordering and validation in one place.
 */
export function RoutineExerciseEditor({
  exercise,
  index,
  count,
  onChange,
  onRemove,
  onMove,
  setsError,
}: {
  exercise: RoutineExerciseDraft
  index: number
  count: number
  onChange: (next: RoutineExerciseDraft) => void
  onRemove: () => void
  onMove: (to: number) => void
  setsError?: string
}) {
  const { t } = useTranslation('routines')
  const notesId = useId()
  const inputs = setInputsFor(exercise.tracking_format)

  const patchSet = (setIndex: number, patch: Partial<RoutineSetDraft>) =>
    onChange({
      ...exercise,
      sets: exercise.sets.map((set, i) => (i === setIndex ? { ...set, ...patch } : set)),
    })

  return (
    <div className="bg-card/50 flex flex-col gap-4 rounded-2xl border border-white/10 p-4">
      <div className="flex items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="truncate font-semibold">{exercise.name}</h3>
          <p className="text-muted-foreground text-xs">
            {t('setsLabel')}: {exercise.sets.length}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <IconButton label={t('moveUp')} disabled={index === 0} onClick={() => onMove(index - 1)}>
            <ChevronUp className="size-4" aria-hidden />
          </IconButton>
          <IconButton
            label={t('moveDown')}
            disabled={index === count - 1}
            onClick={() => onMove(index + 1)}
          >
            <ChevronDown className="size-4" aria-hidden />
          </IconButton>
          <IconButton label={t('removeExercise')} onClick={onRemove} destructive>
            <Trash2 className="size-4" aria-hidden />
          </IconButton>
        </div>
      </div>

      <ol className="flex flex-col gap-2">
        {exercise.sets.map((set, setIndex) => (
          <li key={set.uid} className="flex flex-col gap-2">
            <div className="flex items-end gap-2">
              <span
                className={cn(
                  'w-5 shrink-0 pb-2.5 text-center text-xs font-semibold tabular-nums',
                  set.is_warmup ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {set.is_warmup ? t('warmupShort') : setIndex + 1}
              </span>

              {inputs.reps && (
                <NumberField
                  label={t('reps')}
                  value={set.target_reps}
                  max={1000}
                  onChange={(target_reps) => patchSet(setIndex, { target_reps })}
                />
              )}
              {inputs.weight && (
                <NumberField
                  label={t('weight')}
                  value={set.target_weight}
                  max={9999}
                  step={0.5}
                  onChange={(target_weight) => patchSet(setIndex, { target_weight })}
                />
              )}
              {inputs.seconds && (
                <NumberField
                  label={t('seconds')}
                  value={set.target_seconds}
                  max={86400}
                  onChange={(target_seconds) => patchSet(setIndex, { target_seconds })}
                />
              )}

              {/* Labelled rather than an icon: a flame does not say "warm-up", and the only
                  explanation was an invisible aria-label. The W matches what the set number
                  becomes, so the control and its effect read as the same thing. */}
              <button
                type="button"
                aria-pressed={set.is_warmup}
                onClick={() => patchSet(setIndex, { is_warmup: !set.is_warmup })}
                title={t('warmup')}
                className={cn(
                  'h-10 shrink-0 rounded-full px-3 text-xs font-semibold transition-colors',
                  set.is_warmup
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground bg-white/5',
                )}
              >
                <span className="sm:hidden">{t('warmupShort')}</span>
                <span className="hidden sm:inline">{t('warmup')}</span>
              </button>

              <IconButton
                label={t('removeSet')}
                disabled={exercise.sets.length === 1}
                onClick={() =>
                  onChange({ ...exercise, sets: exercise.sets.filter((_, i) => i !== setIndex) })
                }
              >
                <X className="size-4" aria-hidden />
              </IconButton>
            </div>

            {/* Below the targets rather than beside them: a fourth field on the row left every
                one of them too narrow to read on a phone. Aligned with the set number rather
                than indented under the inputs: it belongs to the set, not to the reps. Same
                field the live workout edits, so the two read alike. */}
            <RestField
              label={t('restLabel')}
              noneLabel={t('restNoneAll')}
              value={set.rest_seconds}
              onChange={(rest_seconds) => patchSet(setIndex, { rest_seconds })}
            />
          </li>
        ))}
      </ol>

      {setsError && <p className="text-destructive text-sm">{setsError}</p>}

      <Button
        type="button"
        variant="secondary"
        className="h-10 rounded-full"
        onClick={() =>
          onChange({
            ...exercise,
            // Carried from the set before it: rest is the one field that is nearly always the
            // same as the last, and moving it onto sets should not mean typing it on each.
            sets: [...exercise.sets, newSet(exercise.sets.at(-1)?.rest_seconds ?? null)],
          })
        }
      >
        <Plus className="size-4" aria-hidden />
        {t('addSet')}
      </Button>

      <div className="flex flex-col gap-1">
        <label
          htmlFor={notesId}
          className="text-muted-foreground text-[0.625rem] font-semibold tracking-wide uppercase"
        >
          {t('notesLabel')}
        </label>
        <Textarea
          id={notesId}
          value={exercise.notes}
          onChange={(event) => onChange({ ...exercise, notes: event.target.value })}
          placeholder={t('notesPlaceholder')}
          rows={2}
        />
      </div>
    </div>
  )
}

function IconButton({
  label,
  onClick,
  disabled,
  destructive,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  destructive?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-30',
        destructive ? 'text-destructive' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}
