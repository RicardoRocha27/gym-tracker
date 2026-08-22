import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/atoms/Spinner'
import { SearchField } from '@/components/molecules/SearchField'
import { Button } from '@/components/vendor/button'
import { useIncrementalReveal } from '@/lib/hooks/useIncrementalReveal'
import { useOnVisible } from '@/lib/hooks/useOnVisible'
import { useExercises } from '../api/queries/useExercises'
import { REVEAL_STEP } from '../constants'
import { useExerciseFilters } from '../hooks/useExerciseFilters'
import { groupByInitial } from '../utils/groupByInitial'
import { ExerciseCard } from './ExerciseCard'
import { ExerciseFilters } from './ExerciseFilters'
import { NoExercisesFound } from './NoExercisesFound'

export function ExercisesPage() {
  const { t } = useTranslation('exercises')
  const { filters, setFilters, clear, isFiltered } = useExerciseFilters()
  const { exercises, isPending, isError, refetch } = useExercises(filters)

  const { count, hasMore, revealMore } = useIncrementalReveal(exercises.length, REVEAL_STEP)

  const sentinelRef = useOnVisible(revealMore, { enabled: hasMore })

  const groups = useMemo(() => groupByInitial(exercises.slice(0, count)), [exercises, count])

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

      {isPending && (
        <div className="flex justify-center py-16">
          <Spinner label={t('loading')} />
        </div>
      )}

      {isError && (
        <div className="flex flex-col items-start gap-3 py-10">
          <p className="text-muted-foreground">{t('failed')}</p>
          <Button variant="secondary" onClick={() => refetch()}>
            {t('retry')}
          </Button>
        </div>
      )}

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
