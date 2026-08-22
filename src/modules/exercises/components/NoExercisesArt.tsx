/**
 * Faint exercise cards behind a magnifier -- the shape of the screen it appears on, rather
 * than a generic "nothing here" glyph. Lives in the slice because a dumbbell is product
 * knowledge, which the presentation layer is not allowed to hold.
 */
export function NoExercisesArt() {
  return (
    <svg
      viewBox="0 0 140 120"
      role="presentation"
      className="text-muted-foreground h-28 w-auto overflow-visible"
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* stacked cards, receding */}
        <rect x="34" y="16" width="72" height="46" rx="10" opacity="0.16" strokeWidth="2" />
        <rect x="26" y="26" width="88" height="56" rx="12" opacity="0.3" strokeWidth="2" />
        <rect x="18" y="36" width="104" height="66" rx="14" opacity="0.5" strokeWidth="2" />

        {/* a dumbbell on the front card */}
        <g opacity="0.45" strokeWidth="2.5">
          <path d="M44 69h8M88 69h8" />
          <rect x="52" y="61" width="7" height="16" rx="2.5" />
          <rect x="81" y="61" width="7" height="16" rx="2.5" />
          <path d="M59 69h22" />
        </g>
      </g>

      {/* the magnifier, the one lit element */}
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
