import { SlidersHorizontal, Star, UserPen } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type Option, OptionGrid } from '@/components/molecules/OptionGrid'
import { ResponsiveFilterPanel } from '@/components/molecules/ResponsiveFilterPanel'
import { Button } from '@/components/vendor/button'
import { cn } from '@/lib/utils'
import type { ExerciseCategory, ExerciseFilters as Filters } from '../api/types'
import { categoryLabelKeys, categoryValues } from '../utils/categories'
import { countActiveFilters } from '../utils/countActiveFilters'
import { type Equipment, equipmentLabelKeys, equipmentValues } from '../utils/equipment'
import { muscleGroupLabelKeys } from '../utils/muscleGroupLabels'
import { type MuscleGroup, muscleGroupNames } from '../utils/muscleGroups'
import { categoryIcons, equipmentIcons } from './filterIcons'
import { MuscleGroupIcon } from './MuscleGroupIcon'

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

  const muscleOptions: Option<MuscleGroup>[] = muscleGroupNames.map((group) => ({
    value: group,
    label: t(muscleGroupLabelKeys[group]),
    icon: <MuscleGroupIcon group={group} />,
  }))

  const equipmentOptions: Option<Equipment>[] = equipmentValues.map((value) => {
    const Icon = equipmentIcons[value]
    return { value, label: t(equipmentLabelKeys[value]), icon: <Icon className="size-[1.15rem]" /> }
  })

  const categoryOptions: Option<ExerciseCategory>[] = categoryValues.map((value) => {
    const Icon = categoryIcons[value]
    return { value, label: t(categoryLabelKeys[value]), icon: <Icon className="size-[1.15rem]" /> }
  })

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
      <div className="flex flex-col gap-6">
        <Toggle
          label={t('favouritesOnly')}
          pressed={filters.favouritesOnly}
          onToggle={() => setFilters({ favouritesOnly: !filters.favouritesOnly })}
          icon={
            <Star
              className={cn('size-[1.15rem]', filters.favouritesOnly && 'fill-current')}
              aria-hidden
            />
          }
        />

        <Toggle
          label={t('customOnly')}
          pressed={filters.customOnly}
          onToggle={() => setFilters({ customOnly: !filters.customOnly })}
          icon={<UserPen className="size-[1.15rem]" aria-hidden />}
        />

        <Section label={t('muscleGroupLabel')}>
          <OptionGrid
            options={muscleOptions}
            value={filters.muscleGroup}
            onChange={(muscleGroup) => setFilters({ muscleGroup })}
            label={t('muscleGroupLabel')}
          />
        </Section>

        <Section label={t('equipmentLabel')}>
          <OptionGrid
            options={equipmentOptions}
            value={filters.equipment as Equipment | null}
            onChange={(equipment) => setFilters({ equipment })}
            label={t('equipmentLabel')}
          />
        </Section>

        <Section label={t('categoryLabel')}>
          <OptionGrid
            options={categoryOptions}
            value={filters.category}
            onChange={(category) => setFilters({ category })}
            label={t('categoryLabel')}
          />
        </Section>

        {activeCount > 0 && (
          <Button variant="secondary" className="h-12 rounded-full" onClick={onClear}>
            {t('clearAll')}
          </Button>
        )}
      </div>
    </ResponsiveFilterPanel>
  )
}

/** The two boolean filters read as one pair, so they share a shape. */
function Toggle({
  label,
  pressed,
  onToggle,
  icon,
}: {
  label: string
  pressed: boolean
  onToggle: () => void
  icon: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        'flex items-center justify-between rounded-xl border px-4 py-3.5 text-sm transition-colors',
        pressed
          ? 'border-primary/50 bg-primary/12 text-foreground'
          : 'text-muted-foreground hover:text-foreground border-transparent bg-white/5',
      )}
    >
      <span className="font-medium">{label}</span>
      <span className={cn(pressed && 'text-primary')}>{icon}</span>
    </button>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{label}</p>
      {children}
    </div>
  )
}
