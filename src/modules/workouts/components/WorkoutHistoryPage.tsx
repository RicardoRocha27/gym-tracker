import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/vendor/empty'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { paths } from '@/core/navigation/routes'
import { useOnVisible } from '@/lib/hooks/useOnVisible'
import { useWorkoutHistory } from '../api/queries/useWorkoutHistory'
import { WorkoutHistoryRow } from './WorkoutHistoryRow'

/** Every finished workout, newest first. */
export function WorkoutHistoryPage() {
  const { t } = useTranslation('workouts')
  const { workouts, isPending, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useWorkoutHistory()

  useHideSplash(!isPending)

  const sentinelRef = useOnVisible(fetchNextPage, {
    enabled: hasNextPage && !isFetchingNextPage,
  })

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('historyLoading')} />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-5 p-6">
      <header className="flex flex-col gap-2">
        <Link
          to={paths.home}
          className="text-muted-foreground hover:text-foreground -ml-1 flex w-fit items-center gap-1.5 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t('historyBack')}
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">{t('historyTitle')}</h1>
      </header>

      {workouts.length === 0 ? (
        <Empty className="min-h-[50dvh]">
          <EmptyHeader>
            <EmptyTitle>{t('historyEmpty')}</EmptyTitle>
            <EmptyDescription>{t('historyEmptyHint')}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {workouts.map((workout) => (
            <WorkoutHistoryRow key={workout.id} workout={workout} />
          ))}
        </ul>
      )}

      {hasNextPage && (
        // Sits below the last row, so the next page is asked for before it is reached.
        <div ref={sentinelRef} className="flex justify-center py-4">
          <Spinner label={t('historyMore')} />
        </div>
      )}
    </div>
  )
}
