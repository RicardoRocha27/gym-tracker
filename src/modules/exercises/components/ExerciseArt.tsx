/**
 * Both list states share the receding-cards motif so they read as one family, with only the
 * lit element differing: a magnifier when the search found nothing, a struck-through cloud
 * when the request never arrived. Shared because the cards are the same drawing, not merely
 * a similar one.
 *
 * Lives in the slice because a dumbbell is product knowledge, which the presentation layer
 * is not allowed to hold.
 */
function StackedCards() {
  return (
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <rect x="34" y="16" width="72" height="46" rx="10" opacity="0.16" strokeWidth="2" />
      <rect x="26" y="26" width="88" height="56" rx="12" opacity="0.3" strokeWidth="2" />
      <rect x="18" y="36" width="104" height="66" rx="14" opacity="0.5" strokeWidth="2" />

      <g opacity="0.45" strokeWidth="2.5">
        <path d="M44 69h8M88 69h8" />
        <rect x="52" y="61" width="7" height="16" rx="2.5" />
        <rect x="81" y="61" width="7" height="16" rx="2.5" />
        <path d="M59 69h22" />
      </g>
    </g>
  )
}

// role stays on each element rather than in here: spread attributes are invisible to the
// a11y lint, which then reads these as images needing a title.
const frame = {
  viewBox: '0 0 140 120',
  className: 'text-muted-foreground h-28 w-auto overflow-visible',
} as const

export function NoExercisesArt() {
  return (
    <svg {...frame} aria-hidden>
      <StackedCards />
      <g
        className="text-primary"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="3.5"
      >
        <circle cx="96" cy="82" r="20" className="fill-background" />
        <circle cx="96" cy="82" r="20" />
        <path d="M111 97l14 14" />
      </g>
    </svg>
  )
}

export function LoadFailedArt() {
  return (
    <svg {...frame} aria-hidden>
      <StackedCards />
      <g
        className="text-destructive"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="3.5"
      >
        {/* the cloud is filled with the page colour so the cards do not read through it */}
        <path
          className="fill-background stroke-none"
          d="M78 94h30a10 10 0 0 0 1-20 14 14 0 0 0-26-5 10 10 0 0 0-5 25z"
        />
        <path d="M78 94h30a10 10 0 0 0 1-20 14 14 0 0 0-26-5 10 10 0 0 0-5 25z" />
        <path d="M74 100 116 62" />
      </g>
    </svg>
  )
}
