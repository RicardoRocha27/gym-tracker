import { ArrowLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { Spinner } from '@/components/atoms/Spinner'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/vendor/empty'
import { useHideSplash } from '@/core/boot/useHideSplash'
import { paths } from '@/core/navigation/routes'
import { cn } from '@/lib/utils'
import { useRoutine } from '../api/queries/useRoutine'
import { dayLabelKeys, isIsoWeekday } from '../utils/dayLabels'
import { describeRest } from '../utils/describeRest'
import { formatSet } from '../utils/formatSet'
import { RoutineActions } from './RoutineActions'

/**
 * The start action is passed in. Starting a workout belongs to the workouts slice, and slices
 * do not import each other -- app/ renders it into this hole.
 */
export function RoutineDetailPage({
  renderStartAction,
}: {
  renderStartAction?: (props: { routineId: string }) => React.ReactNode
}) {
  const { t } = useTranslation('routines')
  const { routineId } = useParams()
  const { data: routine, isPending, isError } = useRoutine(routineId)

  useHideSplash(!isPending)

  if (isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('loading')} />
      </div>
    )
  }

  if (isError || !routine) {
    return (
      <Empty className="min-h-[60dvh]">
        <EmptyHeader>
          <EmptyTitle>{t('notFound')}</EmptyTitle>
          <EmptyDescription>{t('notFoundHint')}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  const day = isIsoWeekday(routine.target_day) ? routine.target_day : null

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-2">
        <Link
          to={paths.routines}
          className="text-muted-foreground hover:text-foreground -ml-1 flex w-fit items-center gap-1.5 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t('detailBack')}
        </Link>

        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h1 className="text-3xl font-semibold tracking-tight break-words">{routine.name}</h1>
            {day && (
              <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs font-medium">
                {t(dayLabelKeys[day])}
              </span>
            )}
          </div>

          <RoutineActions
            routineId={routine.id}
            name={routine.name}
            archived={Boolean(routine.archived_at)}
          />
        </div>

        {renderStartAction?.({ routineId: routine.id })}

        {/* Its own line rather than beside the title: a state the routine is in, not a label
            on its name, and inline it competed with the day badge for the same meaning. */}
        {routine.archived_at && (
          <span className="bg-muted text-muted-foreground w-fit rounded-full px-2.5 py-1 text-xs font-medium">
            {t('archived')}
          </span>
        )}

        {routine.description && (
          <p className="text-muted-foreground break-words">{routine.description}</p>
        )}
      </header>

      <ol className="flex flex-col gap-3">
        {routine.routine_exercises.map((entry, index) => (
          <li key={entry.id}>
            {/* Linking by path rather than importing the exercises slice: routes live in
                core/navigation, so one slice can point at another's screen without depending
                on it. */}
            <Link
              to={`${paths.exercises}/${entry.exercise_id}`}
              className="bg-card/50 focus-visible:ring-ring flex flex-col gap-3 rounded-2xl border border-white/10 p-4 outline-none transition-colors hover:border-white/20 focus-visible:ring-2"
            >
              <div className="flex items-baseline gap-3">
                <span className="text-muted-foreground w-5 shrink-0 text-sm font-semibold tabular-nums">
                  {index + 1}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h2 className="font-semibold break-words">{entry.exercise?.name}</h2>
                  <RestSummary sets={entry.routine_sets} />
                </div>
                <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
              </div>

              <ul className="flex flex-wrap gap-1.5 pl-8">
                {entry.routine_sets.map((set, setIndex) => {
                  const summary = formatSet(set, entry.exercise?.tracking_format ?? 'weight_reps')
                  return (
                    <li
                      key={set.id}
                      className="bg-muted/60 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm tabular-nums"
                    >
                      <span
                        className={cn(
                          'text-xs font-semibold',
                          set.is_warmup ? 'text-primary' : 'text-muted-foreground',
                        )}
                      >
                        {set.is_warmup ? t('warmupShort') : setIndex + 1}
                      </span>
                      <span>{summary ?? t('noTarget')}</span>
                    </li>
                  )
                })}
              </ul>

              {entry.notes && (
                <p className="text-muted-foreground pl-8 text-sm break-words whitespace-pre-line">
                  {entry.notes}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** One line for the exercise's rests, whether they agree or not. */
function RestSummary({ sets }: { sets: { rest_seconds: number | null }[] }) {
  const { t } = useTranslation('routines')
  const rest = describeRest(sets)

  if (rest.kind === 'none') return null

  return (
    <p className="text-muted-foreground text-xs">
      {rest.kind === 'same' ? t('restSame', { seconds: rest.seconds }) : t('restVaries')}
    </p>
  )
}
