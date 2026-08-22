import { SlidersHorizontal, Star } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type Chip, FilterChips } from '@/components/molecules/FilterChips'
import { ResponsiveFilterPanel } from '@/components/molecules/ResponsiveFilterPanel'
import { Button } from '@/components/vendor/button'
import { cn } from '@/lib/utils'
import type { ExerciseCategory, ExerciseFilters as Filters } from '../api/types'
import { categoryLabelKeys, categoryValues } from '../utils/categories'
import { countActiveFilters } from '../utils/countActiveFilters'
import { equipmentLabelKeys, equipmentValues } from '../utils/equipment'
import { type MuscleGroup, muscleGroupNames } from '../utils/muscleGroups'

// Wrapping instead of scrolling: inside a panel there is room to show every option at once,
// and a hidden option is one nobody uses.
const WRAPPED = 'mx-0 flex-wrap overflow-visible px-0'

export function ExerciseFilters({
  filters,
  setFilters,
  onClear,
}: {
  filters: Filters
  setFilters: (patch: Partial<Filters>) => void
  onClear: () => void
}) {
  const { t } = useTranslation('exercises')
  const [open, setOpen] = useState(false)
  const activeCount = countActiveFilters(filters)

  const muscleChips: Chip<MuscleGroup>[] = muscleGroupNames.map((group) => ({
    value: group,
    label: t(group),
  }))
  const equipmentChips: Chip<string>[] = equipmentValues.map((value) => ({
    value,
    label: t(equipmentLabelKeys[value]),
  }))
  const categoryChips: Chip<ExerciseCategory>[] = categoryValues.map((value) => ({
    value,
    label: t(categoryLabelKeys[value]),
  }))

  return (
    <ResponsiveFilterPanel
      open={open}
      onOpenChange={setOpen}
      title={t('filters')}
      trigger={
        <button
          type="button"
          className={cn(
            'flex h-14 shrink-0 items-center gap-2 rounded-full border px-5 text-sm font-medium transition-colors',
            activeCount > 0
              ? 'bg-foreground text-background border-transparent font-semibold'
              : 'bg-card/50 text-muted-foreground hover:text-foreground border-white/15',
          )}
        >
          <SlidersHorizontal className="size-[1.1rem]" aria-hidden />
          {t('filters')}
          {activeCount > 0 && (
            <span className="bg-background/20 grid size-5 place-items-center rounded-full text-xs tabular-nums">
              {activeCount}
            </span>
          )}
        </button>
      }
    >
      <div className="flex flex-col gap-5">
        <button
          type="button"
          aria-pressed={filters.favouritesOnly}
          onClick={() => setFilters({ favouritesOnly: !filters.favouritesOnly })}
          className={cn(
            'flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors',
            filters.favouritesOnly
              ? 'border-primary/40 bg-primary/10 text-foreground'
              : 'text-muted-foreground hover:text-foreground border-transparent bg-white/5',
          )}
        >
          <span className="font-medium">{t('favouritesOnly')}</span>
          <Star
            className={cn('size-4', filters.favouritesOnly && 'text-primary fill-current')}
            aria-hidden
          />
        </button>

        <Group label={t('muscleGroupLabel')}>
          <FilterChips
            options={muscleChips}
            value={filters.muscleGroup}
            onChange={(muscleGroup) => setFilters({ muscleGroup })}
            label={t('muscleGroupLabel')}
            className={WRAPPED}
          />
        </Group>

        <Group label={t('equipmentLabel')}>
          <FilterChips
            options={equipmentChips}
            value={filters.equipment}
            onChange={(equipment) => setFilters({ equipment })}
            label={t('equipmentLabel')}
            className={WRAPPED}
          />
        </Group>

        <Group label={t('categoryLabel')}>
          <FilterChips
            options={categoryChips}
            value={filters.category}
            onChange={(category) => setFilters({ category })}
            label={t('categoryLabel')}
            className={WRAPPED}
          />
        </Group>

        {activeCount > 0 && (
          <Button variant="secondary" className="rounded-full" onClick={onClear}>
            {t('clearAll')}
          </Button>
        )}
      </div>
    </ResponsiveFilterPanel>
  )
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{label}</p>
      {children}
    </div>
  )
}
