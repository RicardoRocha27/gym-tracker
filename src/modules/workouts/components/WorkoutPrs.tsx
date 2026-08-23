import { Trophy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { WorkoutPr } from '../api/actions/fetchWorkoutPrs'
import { formatPr } from '../utils/formatPr'

/** What the session beat. Renders nothing when it beat nothing, rather than saying so. */
export function WorkoutPrs({ prs }: { prs: WorkoutPr[] }) {
  const { t } = useTranslation('workouts')

  if (prs.length === 0) return null

  return (
    <section className="border-primary/25 bg-primary/5 flex flex-col gap-3 rounded-2xl border p-4">
      <h2 className="text-primary flex items-center gap-2 text-sm font-semibold">
        <Trophy className="size-4" aria-hidden />
        {t('prTitle')}
      </h2>
      <ul className="flex flex-col gap-2">
        {prs.map((pr) => {
          const { key, values } = formatPr(pr.kind, pr.value, pr.previousBest)

          return (
            <li key={`${pr.exerciseId}-${pr.kind}`} className="flex flex-col gap-0.5">
              <span className="truncate text-sm font-medium">{pr.exerciseName}</span>
              <span className="text-muted-foreground text-xs tabular-nums">{t(key, values)}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
