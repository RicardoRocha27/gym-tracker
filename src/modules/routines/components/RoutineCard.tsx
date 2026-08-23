import { ChevronRight, Dumbbell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { RoutineListItem } from '../api/types'
import { dayLabelKeys, isIsoWeekday } from '../utils/dayLabels'

export function RoutineCard({ routine }: { routine: RoutineListItem }) {
  const { t } = useTranslation('routines')
  const day = isIsoWeekday(routine.target_day) ? routine.target_day : null

  return (
    <Link
      to={`/routines/${routine.id}`}
      className="bg-card/60 focus-visible:ring-ring flex items-center gap-4 rounded-2xl border border-white/10 p-4 outline-none transition-colors hover:border-white/20 focus-visible:ring-2"
    >
      <span className="bg-primary/12 text-primary grid size-11 shrink-0 place-items-center rounded-xl">
        <Dumbbell className="size-[1.15rem]" aria-hidden />
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-semibold">{routine.name}</h3>
          {day && (
            <span className="bg-muted text-muted-foreground shrink-0 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium">
              {t(dayLabelKeys[day])}
            </span>
          )}
          {routine.archived_at && (
            <span className="bg-muted text-muted-foreground shrink-0 rounded-full px-2 py-0.5 text-[0.6875rem] font-medium">
              {t('archived')}
            </span>
          )}
        </div>
        <p className="text-muted-foreground truncate text-sm">
          {routine.exercise_count > 0
            ? t('exerciseCount', { count: routine.exercise_count })
            : t('noExercises')}
        </p>
      </div>

      <ChevronRight className="text-muted-foreground size-5 shrink-0" aria-hidden />
    </Link>
  )
}
