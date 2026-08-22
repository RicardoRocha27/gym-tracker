import { cn } from '@/lib/utils'

export type Chip<T extends string> = { value: T; label: string }

/**
 * A horizontally scrolling pill row. Tapping the selected chip clears it, so there is no
 * separate reset control to reach for.
 *
 * Only the selected chip gets a container; the rest are bare labels. A row of bordered
 * boxes competes with the cards below it for attention, and the selection is the only part
 * that carries information.
 *
 * Selected is the foreground colour, deliberately not the accent: the accent marks the
 * current navigation destination, and two of them on one screen means neither reads.
 */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Chip<T>[]
  value: T | null
  onChange: (value: T | null) => void
  label: string
  className?: string
}) {
  return (
    <fieldset
      className={cn(
        '-mx-6 flex items-center gap-1 overflow-x-auto px-6 py-0.5 [scrollbar-width:none]',
        className,
      )}
    >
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
              'shrink-0 rounded-full px-4 py-2 text-sm whitespace-nowrap transition-colors',
              selected
                ? 'bg-foreground text-background font-semibold'
                : 'text-muted-foreground hover:text-foreground font-medium',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </fieldset>
  )
}
