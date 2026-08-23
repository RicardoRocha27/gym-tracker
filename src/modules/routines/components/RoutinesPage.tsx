import { Plus } from 'lucide-react'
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
import { useRoutines } from '../api/queries/useRoutines'
import { RoutineCard } from './RoutineCard'
import { RoutinesEmpty } from './RoutinesEmpty'

export function RoutinesPage() {
  const { t } = useTranslation('routines')
  const { routines, isPending, isError, refetch } = useRoutines()

  useHideSplash(!isPending)

  if (isPending) return null

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>
        <Link
          to={paths.newRoutine}
          aria-label={t('newRoutine')}
          className="bg-card/50 text-muted-foreground hover:text-foreground grid size-11 shrink-0 place-items-center rounded-full border border-white/15"
        >
          <Plus className="size-5" aria-hidden />
        </Link>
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
    </div>
  )
}
