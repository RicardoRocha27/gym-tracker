import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type Option<T extends string> = { value: T; label: string; icon: ReactNode }

/**
 * Single-select grid of icon tiles. Picking the selected tile clears it, so there is no
 * separate reset per group.
 *
 * A grid rather than a chip row because tiles give an icon room to be recognisable -- at
 * chip height an icon is decoration, at tile size it is what you read first. Product-blind:
 * labels arrive translated and icons arrive as nodes.
 */
export function OptionGrid<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Option<T>[]
  value: T | null
  onChange: (value: T | null) => void
  label: string
  className?: string
}) {
  return (
    <fieldset className={cn('grid grid-cols-3 gap-2', className)}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? null : option.value)}
            className={cn(
              'flex flex-col items-center gap-1.5 rounded-xl border px-1 py-3 text-center text-[0.6875rem] leading-tight transition-colors',
              selected
                ? 'border-primary/50 bg-primary/12 text-foreground font-semibold'
                : 'text-muted-foreground hover:text-foreground hover:border-white/15 border-transparent bg-white/5 font-medium',
            )}
          >
            <span className={cn('grid size-6 place-items-center', selected && 'text-primary')}>
              {option.icon}
            </span>
            {option.label}
          </button>
        )
      })}
    </fieldset>
  )
}
