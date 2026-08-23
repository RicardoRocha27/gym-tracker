import { cn } from '@/lib/utils'

/**
 * The lit-from-somewhere backdrop the design leans on: a warm cast at the top of the screen,
 * and optionally an accent bloom low down.
 *
 * The accent is opt-in because it exists to light a primary action. On a scrolling content
 * screen there is nothing down there to light but the navigation, and a second coloured
 * source only costs contrast.
 *
 * Decorative and inert -- it never receives pointer events, and carries no label because
 * there is nothing to announce.
 *
 * Sits at -z-10, which means it paints beneath page content but above the canvas. That only
 * holds while the root element has no background of its own: give html a background and
 * body stops propagating to the canvas, starts painting its own box, and covers this.
 */
export function AmbientGlow({
  accent = false,
  className,
}: {
  accent?: boolean
  className?: string
}) {
  return (
    <div aria-hidden className={cn('pointer-events-none fixed inset-0 -z-10', className)}>
      <div className="absolute -top-1/4 left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.42_0.07_62/0.5),transparent_65%)]" />
      {accent && (
        <div className="absolute -bottom-1/3 left-1/2 h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.9_0.208_124/0.16),transparent_62%)]" />
      )}
    </div>
  )
}
