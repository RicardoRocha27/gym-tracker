import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@/components/atoms/Spinner'
import { AlphabetRail } from '@/components/molecules/AlphabetRail'
import { type Chip, FilterChips } from '@/components/molecules/FilterChips'
import { SearchField } from '@/components/molecules/SearchField'
import { Button } from '@/components/vendor/button'
import { useActiveAnchor } from '@/lib/hooks/useActiveAnchor'
import { useIncrementalReveal } from '@/lib/hooks/useIncrementalReveal'
import { useOnVisible } from '@/lib/hooks/useOnVisible'
import { useExercises } from '../api/queries/useExercises'
import { REVEAL_STEP } from '../constants'
import { useExerciseFilters } from '../hooks/useExerciseFilters'
import { letterAnchorId, useLetterJump } from '../hooks/useLetterJump'
import { groupByInitial } from '../utils/groupByInitial'
import { type MuscleGroup, muscleGroupNames } from '../utils/muscleGroups'
import { ExerciseCard } from './ExerciseCard'

export function ExercisesPage() {
  const { t } = useTranslation('exercises')
  const { filters, setFilters, clear, isFiltered } = useExerciseFilters()
  const { exercises, isPending, isError, refetch } = useExercises(filters)

  const { count, hasMore, revealMore, revealAll } = useIncrementalReveal(
    exercises.length,
    REVEAL_STEP,
  )

  const sentinelRef = useOnVisible(revealMore, { enabled: hasMore })

  const groups = useMemo(() => groupByInitial(exercises.slice(0, count)), [exercises, count])

  // Every initial the data actually has, so the rail can dim the ones it does not and a tap
  // on a missing letter can resolve to the next one that exists.
  const availableInitials = useMemo(
    () => groupByInitial(exercises).map((group) => group.initial),
    [exercises],
  )
  const available = useMemo(() => new Set(availableInitials), [availableInitials])
  const jumpTo = useLetterJump(revealAll, availableInitials)

  const anchorIds = useMemo(() => groups.map((group) => letterAnchorId(group.initial)), [groups])
  const activeAnchor = useActiveAnchor(anchorIds)
  const activeLetter = activeAnchor?.replace('exercise-letter-', '') ?? null

  const chips: Chip<MuscleGroup>[] = muscleGroupNames.map((group) => ({
    value: group,
    label: t(group),
  }))

  // Searching returns a short, already-relevant list, where jumping by letter means nothing.
  const showRail = filters.search.trim() === '' && exercises.length > 0

  return (
    <div className={`flex flex-col gap-5 p-6 ${showRail ? 'pr-10 md:pr-6' : ''}`}>
      <h1 className="text-3xl font-semibold tracking-tight">{t('title')}</h1>

      <SearchField
        value={filters.search}
        onChange={(search) => setFilters({ search })}
        placeholder={t('searchPlaceholder')}
        clearLabel={t('clearSearch')}
      />

      <FilterChips
        options={chips}
        value={filters.muscleGroup}
        onChange={(muscleGroup) => setFilters({ muscleGroup })}
        label={t('muscleGroupFilter')}
      />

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
        <div className="flex flex-col items-start gap-3 py-10">
          <p className="font-medium">{t('empty')}</p>
          <p className="text-muted-foreground text-sm">{t('emptyHint')}</p>
          {isFiltered && (
            <Button variant="secondary" onClick={clear}>
              {t('clearFilters')}
            </Button>
          )}
        </div>
      )}

      {groups.map((group) => (
        <section key={group.initial} className="flex flex-col gap-3">
          <h2
            id={letterAnchorId(group.initial)}
            className="text-muted-foreground scroll-mt-4 border-b pb-1.5 text-sm font-semibold"
          >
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

      {showRail && (
        <AlphabetRail
          active={activeLetter}
          available={available}
          onJump={jumpTo}
          label={t('jumpToLetter')}
        />
      )}
    </div>
  )
}
