import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/vendor/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/vendor/dialog'
import { Field, FieldLabel } from '@/components/vendor/field'
import { Input } from '@/components/vendor/input'
import { useSyncRoutine } from '../hooks/useSyncRoutine'
import type { PerformedExercise } from '../utils/syncDraft'

/**
 * Shown after a workout that drifted from its routine: keep the change, or keep it as a
 * separate routine. Renders nothing when the session followed the plan.
 */
export function SyncRoutineActions({
  routineId,
  performed,
  onCreated,
}: {
  routineId: string | undefined
  performed: PerformedExercise[]
  onCreated?: (routine: { id: string; name: string }) => void
}) {
  const { t } = useTranslation('routines')
  const sync = useSyncRoutine(routineId, performed, onCreated)
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')

  if (sync.saved) {
    return (
      <p className="text-muted-foreground text-sm">
        {sync.saved === 'updated' ? t('syncUpdated') : t('syncCreated')}
      </p>
    )
  }

  if (!sync.differs) return null

  return (
    <section className="bg-card/60 flex flex-col gap-3 rounded-2xl border border-white/8 p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-semibold">{t('syncTitle')}</h2>
        <p className="text-muted-foreground text-xs">{t('syncBody')}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          className="h-10 rounded-full"
          disabled={sync.pending}
          onClick={sync.update}
        >
          {sync.pending ? t('syncSaving') : t('syncUpdate')}
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="h-10 rounded-full"
          disabled={sync.pending}
          onClick={() => {
            setName(t('copyOf', { name: sync.name }))
            setNaming(true)
          }}
        >
          {t('syncSaveAsNew')}
        </Button>
      </div>

      {sync.isError && (
        <p role="alert" className="text-destructive text-sm">
          {t('syncFailed')}
        </p>
      )}

      <Dialog open={naming} onOpenChange={setNaming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('syncNewTitle')}</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="sync-routine-name">{t('nameLabel')}</FieldLabel>
            <Input
              id="sync-routine-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => setNaming(false)}>
              {t('cancel')}
            </Button>
            <Button
              type="button"
              disabled={name.trim().length < 2 || sync.pending}
              onClick={() => {
                sync.saveAsNew(name.trim())
                setNaming(false)
              }}
            >
              {t('syncNewConfirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
