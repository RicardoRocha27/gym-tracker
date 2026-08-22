import { cn } from '@/lib/utils'

export type Chip<T extends string> = { value: T; label: string }

/**
 * A horizontally scrolling pill row. Tapping the selected chip clears it, so there is no
 * separate reset control to reach for.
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
      className={cn('-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none]', className)}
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
              'shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors',
              selected
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground hover:text-foreground border',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </fieldset>
  )
}
