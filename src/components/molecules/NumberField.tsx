import { useId } from 'react'
import { Input } from '@/components/vendor/input'
import { cn } from '@/lib/utils'

/**
 * A number that may be blank. An empty input is null rather than 0 -- "not set" and "set to
 * zero" are different things, and coercing the first into the second would record numbers the
 * reader never chose.
 *
 * Promoted here from the routines slice once workouts needed the same input. It knows nothing
 * about either: a label, a number or null, and a change handler.
 */
export function NumberField({
  label,
  value,
  onChange,
  max,
  step,
  onBlur,
  className,
}: {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  max?: number
  step?: number
  onBlur?: () => void
  className?: string
}) {
  const id = useId()

  return (
    <div className={cn('flex min-w-0 flex-1 flex-col gap-1', className)}>
      <label
        htmlFor={id}
        className="text-muted-foreground text-[0.625rem] font-semibold tracking-wide uppercase"
      >
        {label}
      </label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        max={max}
        step={step}
        value={value ?? ''}
        onChange={(event) =>
          onChange(event.target.value === '' ? null : Number(event.target.value))
        }
        onBlur={onBlur}
        className="h-10 tabular-nums"
      />
    </div>
  )
}
