import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/atoms/Spinner'
import { SearchField } from '@/components/molecules/SearchField'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { useIncrementalReveal } from '@/lib/hooks/useIncrementalReveal'
import { useOnVisible } from '@/lib/hooks/useOnVisible'
import { useExercises } from '../api/queries/useExercises'
import { REVEAL_STEP } from '../constants'
import { useExerciseFilters } from '../hooks/useExerciseFilters'
import { groupByInitial } from '../utils/groupByInitial'
import { ExerciseCard } from './ExerciseCard'
import { ExerciseFilters } from './ExerciseFilters'
import { ExercisesLoadFailed } from './ExercisesLoadFailed'
import { NoExercisesFound } from './NoExercisesFound'

export function ExercisesPage() {
  const { t } = useTranslation('exercises')
  const { filters, setFilters, clear, isFiltered } = useExerciseFilters()
  const { exercises, isPending, isError, refetch } = useExercises(filters)

  // The splash stays up through this screen's first fetch, so a refresh shows one loading
  // state. isPending is only true before any data arrives -- keepPreviousData covers filter
  // changes and the cache covers coming back to the tab.
  useHideSplash(!isPending)

  const { count, hasMore, revealMore } = useIncrementalReveal(exercises.length, REVEAL_STEP)

  const sentinelRef = useOnVisible(revealMore, { enabled: hasMore })

  const groups = useMemo(() => groupByInitial(exercises.slice(0, count)), [exercises, count])

  // Still covered by the splash.
  if (isPending) return null

  return (
    <div className="flex flex-col gap-5 p-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>

      <div className="flex items-center gap-2">
        <SearchField
          value={filters.search}
          onChange={(search) => setFilters({ search })}
          placeholder={t('searchPlaceholder')}
          clearLabel={t('clearSearch')}
          className="min-w-0 flex-1"
        />
        <ExerciseFilters filters={filters} setFilters={setFilters} onClear={clear} />
      </div>

      {isError && <ExercisesLoadFailed onRetry={refetch} />}

      {!isPending && !isError && exercises.length === 0 && (
        <NoExercisesFound onClear={clear} showClear={isFiltered} />
      )}

      {groups.map((group) => (
        <section key={group.initial} className="flex flex-col gap-3">
          <h2 className="text-muted-foreground border-b pb-1.5 text-sm font-semibold">
            {group.initial}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {group.items.map((exercise) => (
              <li key={exercise.id}>
                <ExerciseCard exercise={exercise} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      {hasMore && (
        // Sits below the last card, so more is revealed before it is reached.
        <div ref={sentinelRef} className="flex justify-center py-6">
          <Spinner label={t('loadingMore')} />
        </div>
      )}
    </div>
  )
}
