import { Target } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NumberField } from '@/components/molecules/NumberField'
import { Button } from '@/components/vendor/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/vendor/dialog'
import { Field, FieldLabel } from '@/components/vendor/field'
import { cn } from '@/lib/utils'
import { useWeeklyGoalProgress } from '../hooks/useWeeklyGoalProgress'

/**
 * This week against the weekly target.
 *
 * Nothing here counts down a streak or records a miss. The brief is explicit that a goal should
 * motivate rather than punish, so a week that fell short simply ends and the next one starts at
 * nothing.
 */
export function WeeklyGoalCard({ showControls = true }: { showControls?: boolean }) {
  const { t } = useTranslation('goals')
  const goal = useWeeklyGoalProgress()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<number | null>(null)

  if (goal.isPending) return null

  const open = () => {
    setDraft(goal.target || 3)
    setEditing(true)
  }

  if (!goal.goal) {
    if (!showControls) return null

    return (
      <>
        <button
          type="button"
          onClick={open}
          className="bg-card/60 hover:bg-card flex items-center gap-3 rounded-2xl border border-white/8 px-4 py-3 text-left transition-colors"
        >
          <Target className="text-primary size-5 shrink-0" aria-hidden />
          <span className="flex min-w-0 flex-col">
            <span className="text-sm font-medium">{t('setAction')}</span>
            <span className="text-muted-foreground text-xs">{t('setBody')}</span>
          </span>
        </button>
        <TargetDialog
          open={editing}
          onOpenChange={setEditing}
          draft={draft}
          onDraft={setDraft}
          saving={goal.saving}
          onSave={(target) => {
            goal.setTarget(target)
            setEditing(false)
          }}
        />
      </>
    )
  }

  return (
    <section className="bg-card/60 flex flex-col gap-3 rounded-2xl border border-white/8 p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          {t('weeklyTitle')}
        </h2>
        {showControls && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={open} className="text-primary text-xs font-semibold">
              {t('editAction')}
            </button>
            <button
              type="button"
              onClick={() => goal.setPaused(!goal.paused)}
              className="text-muted-foreground hover:text-foreground text-xs font-semibold"
            >
              {goal.paused ? t('resume') : t('pause')}
            </button>
          </div>
        )}
      </div>

      {goal.paused ? (
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">{t('paused')}</p>
          <p className="text-muted-foreground text-xs">
            {t('pausedBody', { target: goal.target })}
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm font-medium tabular-nums">
            {goal.done > goal.target
              ? t('beaten', { done: goal.done, target: goal.target })
              : goal.met
                ? t('met', { done: goal.done, target: goal.target })
                : t('progress', { done: goal.done, target: goal.target })}
          </p>

          <div className="bg-muted h-2 overflow-hidden rounded-full">
            <div
              className={cn('h-full rounded-full transition-[width]', 'bg-primary')}
              style={{ width: `${goal.fraction * 100}%` }}
            />
          </div>

          {!goal.met && (
            <p className="text-muted-foreground text-xs">
              {goal.daysLeft === 1
                ? t('lastDay', { count: goal.remaining })
                : t('remainingWithTime', { count: goal.remaining, days: goal.daysLeft })}
            </p>
          )}
        </>
      )}

      {goal.isError && (
        <p role="alert" className="text-destructive text-xs">
          {t('failed')}
        </p>
      )}

      <TargetDialog
        open={editing}
        onOpenChange={setEditing}
        draft={draft}
        onDraft={setDraft}
        saving={goal.saving}
        onSave={(target) => {
          goal.setTarget(target)
          setEditing(false)
        }}
      />
    </section>
  )
}

function TargetDialog({
  open,
  onOpenChange,
  draft,
  onDraft,
  saving,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  draft: number | null
  onDraft: (value: number | null) => void
  saving: boolean
  onSave: (target: number) => void
}) {
  const { t } = useTranslation('goals')
  const valid = draft !== null && draft >= 1 && draft <= 100

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('setTitle')}</DialogTitle>
          <DialogDescription>{t('setBody')}</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="weekly-target">{t('targetLabel')}</FieldLabel>
          <NumberField label={t('targetLabel')} value={draft} max={100} onChange={onDraft} />
        </Field>
        <DialogFooter>
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            {t('cancel')}
          </Button>
          <Button
            type="button"
            disabled={!valid || saving}
            onClick={() => valid && onSave(draft as number)}
          >
            {saving ? t('saving') : t('save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
