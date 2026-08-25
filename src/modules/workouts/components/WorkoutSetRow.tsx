import { Check, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NumberField } from '@/components/molecules/NumberField'
import { RestField } from '@/components/molecules/RestField'
import { cn } from '@/lib/utils'
import type { SetPatch } from '../api/actions/updateWorkoutSet'
import type { WorkoutSet } from '../api/types'
import { useSetEditor } from '../hooks/useSetEditor'

/**
 * One logged set. Markup plus the editor hook: what is typed lives in the hook and reaches the
 * server on blur.
 *
 * Marking done commits whatever is in the inputs first. Tapping the tick with an unblurred
 * value is the normal way to finish a set, and losing that number would be the worst possible
 * bug on this screen.
 */
export function WorkoutSetRow({
  set,
  index,
  trackingFormat,
  canRemove,
  onPatch,
  onRemove,
}: {
  set: WorkoutSet
  index: number
  trackingFormat: string
  canRemove: boolean
  onPatch: (patch: SetPatch) => void
  onRemove: () => void
}) {
  const { t } = useTranslation('workouts')
  const { draft, setField, commitField } = useSetEditor(set, onPatch)

  const done = set.completed_at !== null
  const timed = trackingFormat === 'time' || trackingFormat === 'distance_time'
  const showWeight = !timed && trackingFormat !== 'reps'

  const toggleDone = () => {
    // Commit the inputs before the completion, so the tick never records a stale number.
    for (const field of ['weight', 'reps', 'seconds', 'rest_seconds'] as const) {
      commitField(field)
    }
    // The rest is read back off this timestamp, so nothing else has to be told about it.
    onPatch({ completed_at: done ? null : new Date().toISOString() })
  }

  return (
    <li
      className={cn(
        'flex flex-col gap-2 rounded-xl px-2 py-2 transition-colors',
        done && 'bg-primary/10',
      )}
    >
      <div className="flex items-end gap-2">
        <span
          className={cn(
            'w-5 shrink-0 pb-2.5 text-center text-xs font-semibold tabular-nums',
            done ? 'text-primary' : 'text-muted-foreground',
          )}
        >
          {set.is_warmup ? t('warmup').charAt(0) : index + 1}
        </span>

        {timed ? (
          <NumberField
            label={t('seconds')}
            value={draft.seconds}
            max={86400}
            onChange={(value) => setField('seconds', value)}
            onBlur={() => commitField('seconds')}
          />
        ) : (
          <>
            <NumberField
              label={t('reps')}
              value={draft.reps}
              max={1000}
              onChange={(value) => setField('reps', value)}
              onBlur={() => commitField('reps')}
            />
            {showWeight && (
              <NumberField
                label={t('weight')}
                value={draft.weight}
                max={9999}
                step={0.5}
                onChange={(value) => setField('weight', value)}
                onBlur={() => commitField('weight')}
              />
            )}
          </>
        )}

        <button
          type="button"
          aria-label={done ? t('markNotDone') : t('markDone')}
          aria-pressed={done}
          onClick={toggleDone}
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-full border transition-colors',
            done
              ? 'bg-primary text-primary-foreground border-transparent'
              : 'text-muted-foreground hover:text-foreground border-white/15',
          )}
        >
          <Check className="size-[1.1rem]" aria-hidden />
        </button>

        <button
          type="button"
          aria-label={t('removeSet')}
          disabled={!canRemove}
          onClick={onRemove}
          className="text-muted-foreground hover:text-foreground grid size-10 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-30"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      {/* Below the numbers rather than beside them, and the same field the builder plans with,
          so a rest reads and edits the same way whether it is being planned or run. Not indented
          under them: it belongs to the set, so it starts where the set number starts. */}
      <RestField
        label={t('restSetLabel')}
        noneLabel={t('restSetNone')}
        value={draft.rest_seconds}
        onChange={(rest_seconds) => setField('rest_seconds', rest_seconds)}
        onBlur={() => commitField('rest_seconds')}
      />
    </li>
  )
}
