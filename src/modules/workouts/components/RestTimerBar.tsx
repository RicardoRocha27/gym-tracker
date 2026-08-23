import { Plus, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { formatDuration } from '../utils/formatDuration'

/**
 * Sits above the bottom navigation, where a resting reader can see it without holding the
 * screen. The bar drains left to right so the remaining time is readable at arm's length,
 * which is where a phone is between sets.
 */
export function RestTimerBar({
  remaining,
  total,
  label,
  done,
  onExtend,
  onDismiss,
}: {
  remaining: number
  total: number
  label: string
  done: boolean
  onExtend: () => void
  onDismiss: () => void
}) {
  const progress = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0
  const { t } = useTranslation('workouts')

  return (
    <div role="timer" aria-live="off" className="fixed inset-x-0 bottom-24 z-30 px-6 md:bottom-6">
      <div className="bg-card/90 mx-auto flex max-w-xl items-center gap-3 overflow-hidden rounded-2xl border border-white/12 p-3 shadow-[0_8px_32px_-8px_rgba(0,0,0,0.8)] backdrop-blur-xl">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                'text-lg font-semibold tabular-nums',
                done ? 'text-primary' : 'text-foreground',
              )}
            >
              {formatDuration(remaining)}
            </span>
            <span className="text-muted-foreground min-w-0 truncate text-xs">
              {done ? t('restDone') : `${t('resting')} · ${label}`}
            </span>
          </div>

          <div className="bg-muted h-1 overflow-hidden rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-[width] duration-1000 ease-linear"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onExtend}
          aria-label={t('addThirty')}
          className="text-muted-foreground hover:text-foreground grid h-10 shrink-0 place-items-center rounded-full px-3 text-xs font-semibold"
        >
          <span className="flex items-center gap-0.5">
            <Plus className="size-3.5" aria-hidden />
            30
          </span>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label={t('skipRest')}
          className="text-muted-foreground hover:text-foreground grid size-10 shrink-0 place-items-center rounded-full"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  )
}
