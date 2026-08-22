import { cn } from '@/lib/utils'

/**
 * The lit-from-somewhere backdrop the design leans on: a warm cast at the top of the
 * screen and an accent bloom low down. Decorative and inert -- it never receives pointer
 * events, and it carries no label because there is nothing to announce.
 */
export function AmbientGlow({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('pointer-events-none fixed inset-0 -z-10', className)}>
      <div className="absolute -top-1/4 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.42_0.07_62/0.5),transparent_65%)]" />
      <div className="absolute -bottom-1/3 left-1/2 h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.9_0.208_124/0.16),transparent_62%)]" />
    </div>
  )
}
