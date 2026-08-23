import { Archive, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/vendor/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/vendor/empty'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { paths } from '@/core/navigation/routes'
import { cn } from '@/lib/utils'
import { useRoutines } from '../api/queries/useRoutines'
import { useShowArchived } from '../hooks/useShowArchived'
import { RoutineCard } from './RoutineCard'
import { RoutinesEmpty } from './RoutinesEmpty'

export function RoutinesPage() {
  const { t } = useTranslation('routines')
  const { showArchived, toggle } = useShowArchived()
  const { routines, isPending, isError, refetch } = useRoutines(showArchived)
  const archivedCount = routines.filter((routine) => routine.archived_at !== null).length

  useHideSplash(!isPending)

  if (isPending) return null

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
        <div className="flex shrink-0 items-center gap-2">
          {/* Icon-only, so the state has to be visible rather than written: filled means
              archived routines are in the list, matching how a selected filter chip reads. */}
          <button
            type="button"
            aria-pressed={showArchived}
            onClick={toggle}
            aria-label={showArchived ? t('hideArchived') : t('showArchived')}
            title={showArchived ? t('hideArchived') : t('showArchived')}
            className={cn(
              'grid size-11 shrink-0 place-items-center rounded-full border transition-colors',
              showArchived
                ? 'bg-foreground text-background border-transparent'
                : 'bg-card/50 text-muted-foreground hover:text-foreground border-white/15',
            )}
          >
            <Archive className="size-5" aria-hidden />
          </button>

          <Link
            to={paths.newRoutine}
            aria-label={t('newRoutine')}
            className="bg-card/50 text-muted-foreground hover:text-foreground grid size-11 shrink-0 place-items-center rounded-full border border-white/15"
          >
            <Plus className="size-5" aria-hidden />
          </Link>
        </div>
      </div>

      {isError && (
        <Empty className="min-h-[52dvh]">
          <EmptyHeader>
            <EmptyTitle>{t('failed')}</EmptyTitle>
            <EmptyDescription>{t('failedHint')}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="secondary" className="rounded-full" onClick={() => refetch()}>
              {t('retry')}
            </Button>
          </EmptyContent>
        </Empty>
      )}

      {!isError && routines.length === 0 && <RoutinesEmpty />}

      {routines.length > 0 && (
        <ul className="flex flex-col gap-2.5">
          {routines.map((routine) => (
            <li key={routine.id}>
              <RoutineCard routine={routine} />
            </li>
          ))}
        </ul>
      )}

      {/* Answers "did that work?" -- otherwise revealing archived routines when there are
          none looks like the toggle did nothing. */}
      {showArchived && archivedCount === 0 && (
        <p className="text-muted-foreground text-sm">{t('noArchived')}</p>
      )}
    </div>
  )
}
