import { useId } from 'react'
import { Input } from '@/components/vendor/input'
import { cn } from '@/lib/utils'

/**
 * A planned target that may be blank. An empty input is null rather than 0 -- "no target" and
 * "a target of zero" are different things, and coercing the first into the second would put
 * numbers in a routine that the user never chose.
 */
export function NumberField({
  label,
  value,
  onChange,
  max,
  step,
  className,
}: {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  max?: number
  step?: number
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
        className="h-10 tabular-nums"
      />
    </div>
  )
}
