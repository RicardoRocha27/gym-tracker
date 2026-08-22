import { cn } from '@/lib/utils'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

/**
 * A jump-to-letter rail down the right edge. Product-blind: it knows letters, not what is
 * being indexed.
 *
 * Mobile only. On a wide screen the scrollbar already gives coarse positioning and far more
 * rows are visible at once, so the rail would cover content to solve a problem that is not
 * there.
 *
 * Letters are distributed across a fixed height rather than stacked at a fixed size, so all
 * 27 targets fit a short phone without shrinking the glyphs to nothing. Each row is wider
 * than its glyph, which is what makes it tappable.
 */
export function AlphabetRail({
  active,
  available,
  onJump,
  label,
  topLabel = '#',
  className,
}: {
  active: string | null
  available: ReadonlySet<string>
  onJump: (letter: string | null) => void
  label: string
  topLabel?: string
  className?: string
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        // w-5 + pr-1 is exactly 1.5rem, the page's own padding: the rail fits the gutter that
        // already exists rather than asking for a wider one, so the layout stays symmetric
        // and nothing moves when it is hidden.
        'fixed top-1/2 right-0 z-20 flex h-[min(30rem,68dvh)] -translate-y-1/2 flex-col justify-between pr-1 md:hidden',
        className,
      )}
    >
      <RailButton
        label={topLabel}
        active={active === topLabel}
        present={available.has(topLabel)}
        onClick={() => onJump(null)}
      />
      {LETTERS.map((letter) => (
        <RailButton
          key={letter}
          label={letter}
          active={active === letter}
          present={available.has(letter)}
          onClick={() => onJump(letter)}
        />
      ))}
    </nav>
  )
}

function RailButton({
  label,
  active,
  present,
  onClick,
}: {
  label: string
  active: boolean
  present: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      // A letter with nothing under it is dimmed but still tappable: it scrolls to the next
      // letter that does exist, which is more useful than a dead target.
      aria-current={active ? 'true' : undefined}
      className={cn(
        'flex w-5 items-center justify-center rounded text-[0.625rem] leading-none font-semibold tabular-nums transition-colors',
        active && 'text-primary scale-125',
        !active && present && 'text-muted-foreground hover:text-foreground',
        !active && !present && 'text-muted-foreground/35',
      )}
    >
      {label}
    </button>
  )
}
