import { Timer } from 'lucide-react'
import { NumberField } from '@/components/molecules/NumberField'
import { formatDuration } from '@/lib/formatDuration'
import { cn } from '@/lib/utils'

/**
 * A rest, in seconds, read back as minutes.
 *
 * Here rather than in a slice because a rest is planned in the routine builder and changed in
 * the live workout, and the two have to look like the same thing -- one field that read
 * differently in each place was exactly the confusion this was meant to end.
 *
 * Seconds go in because that is what a rest is stored as and what a keypad types quickly. The
 * mm:ss beside it is what anyone actually reads: 150 means nothing at a glance, 2:30 does.
 */
export function RestField({
  label,
  value,
  onChange,
  onBlur,
  noneLabel,
  className,
}: {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  onBlur?: () => void
  /** Shown in place of a duration when nothing rests, so the blank is explained. */
  noneLabel: string
  className?: string
}) {
  return (
    <div className={cn('flex items-end gap-2', className)}>
      <Timer className="text-muted-foreground mb-3 size-3.5 shrink-0" aria-hidden />
      <NumberField
        label={label}
        value={value}
        max={1800}
        onChange={onChange}
        onBlur={onBlur}
        className="max-w-24"
      />
      <span className="text-muted-foreground mb-3 text-xs tabular-nums">
        {value ? formatDuration(value) : noneLabel}
      </span>
    </div>
  )
}
