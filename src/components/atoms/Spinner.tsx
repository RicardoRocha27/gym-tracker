import { cn } from '@/lib/utils'

/**
 * Takes its label as a prop rather than translating: this layer is product-blind, so it
 * cannot reach i18n setup in core/. Callers pass an already-translated string.
 */
export function Spinner({ label, className }: { label: string; className?: string }) {
  return (
    <output aria-label={label} className={cn('inline-flex', className)}>
      <span className="border-muted border-t-primary block size-6 animate-spin rounded-full border-2" />
    </output>
  )
}
