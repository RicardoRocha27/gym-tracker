import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { paths } from '@/core/navigation/routes'
import { cn } from '@/lib/utils'
import { useTrainingCalendar } from '../hooks/useTrainingCalendar'

/**
 * Which days were trained, so consistency is visible without reading a list.
 *
 * A trained day is a link to that session; every other day is inert text rather than a
 * disabled button, because there is nothing to press.
 */
export function TrainingCalendar() {
  const { t, i18n } = useTranslation('workouts')
  const calendar = useTrainingCalendar()

  const monthLabel = new Intl.DateTimeFormat(i18n.language, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(calendar.year, calendar.month - 1, 1))

  // Read from the locale rather than written out, and Monday-first to match the grid. Keyed by
  // the ISO weekday because narrow labels repeat -- English gives two Ts and two Ss.
  // 1 June 2026 is a Monday, which is all this needs it for.
  const weekdayFormat = new Intl.DateTimeFormat(i18n.language, { weekday: 'narrow' })
  const weekdays = Array.from({ length: 7 }, (_, index) => ({
    iso: index + 1,
    label: weekdayFormat.format(new Date(2026, 5, 1 + index)),
  }))

  const dayFormat = new Intl.DateTimeFormat(i18n.language, { day: 'numeric', month: 'long' })

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
          {t('calendarTitle')}
        </h2>
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground mr-1 text-xs capitalize">{monthLabel}</span>
          <button
            type="button"
            aria-label={t('calendarPrevious')}
            onClick={calendar.goBack}
            className="text-muted-foreground hover:text-foreground grid size-8 place-items-center rounded-full"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={t('calendarNext')}
            disabled={!calendar.canGoForward}
            onClick={calendar.goForward}
            className="text-muted-foreground hover:text-foreground grid size-8 place-items-center rounded-full disabled:opacity-25"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="bg-card/60 flex flex-col gap-1 rounded-2xl border border-white/8 p-3">
        <div className="grid grid-cols-7 gap-1">
          {weekdays.map((weekday) => (
            <span
              key={weekday.iso}
              aria-hidden
              className="text-muted-foreground grid h-6 place-items-center text-[0.625rem] font-semibold uppercase"
            >
              {weekday.label}
            </span>
          ))}
        </div>

        {calendar.weeks.map((week) => (
          <div key={week[0].key} className="grid grid-cols-7 gap-1">
            {week.map((cell) => {
              const trained = calendar.byDay.get(cell.key)
              const isToday = cell.key === calendar.todayKey

              if (!trained) {
                return (
                  <span
                    key={cell.key}
                    className={cn(
                      'grid h-9 place-items-center rounded-full text-xs tabular-nums',
                      cell.inMonth ? 'text-muted-foreground' : 'text-muted-foreground/40',
                      isToday && 'ring-1 ring-white/20',
                    )}
                  >
                    {cell.day}
                  </span>
                )
              }

              return (
                <Link
                  key={cell.key}
                  to={`${paths.workouts}/${trained[0].workoutId}`}
                  aria-label={t('calendarDayLabel', {
                    date: dayFormat.format(new Date(`${cell.key}T12:00:00`)),
                    routine: trained[0].routineName ?? t('title'),
                  })}
                  className={cn(
                    'bg-primary text-primary-foreground grid h-9 place-items-center rounded-full text-xs font-semibold tabular-nums transition-opacity hover:opacity-80',
                    !cell.inMonth && 'opacity-40',
                    isToday && 'ring-2 ring-white/40',
                  )}
                >
                  {cell.day}
                </Link>
              )
            })}
          </div>
        ))}
      </div>

      <p className="text-muted-foreground text-xs">
        {calendar.trainedThisMonth === 0
          ? t('calendarNoneYet')
          : t('calendarTrainedDays', { count: calendar.trainedThisMonth })}
      </p>
    </section>
  )
}
