import { cn } from '@/lib/utils'

/**
 * Takes the product name as a prop rather than hard-coding it: this layer is
 * product-blind, so the caller passes an already-translated string.
 */
export function Wordmark({ name, className }: { name: string; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span className="bg-primary flex size-8 items-center justify-center rounded-[0.6rem]">
        <span className="border-primary-foreground size-3 rounded-[0.2rem] border-2" />
      </span>
      <span className="text-lg font-semibold tracking-tight">{name}</span>
    </div>
  )
}
