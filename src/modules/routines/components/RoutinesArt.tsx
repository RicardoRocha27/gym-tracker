/**
 * A stack of rows with a lit plus, echoing the list this appears in -- the same approach as
 * the exercise library's empty art, kept per-slice because each draws its own subject.
 */
export function RoutinesArt() {
  return (
    <svg
      viewBox="0 0 140 120"
      aria-hidden
      className="text-muted-foreground h-28 w-auto overflow-visible"
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2">
        <rect x="20" y="20" width="100" height="26" rx="9" opacity="0.18" />
        <rect x="20" y="52" width="100" height="26" rx="9" opacity="0.32" />
        <rect x="20" y="84" width="100" height="26" rx="9" opacity="0.5" />

        <g opacity="0.4" strokeWidth="2.4">
          <path d="M32 33h10M32 65h10M32 97h10" />
        </g>
      </g>

      <g className="text-primary" fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx="104" cy="97" r="16" className="fill-background" strokeWidth="3.5" />
        <circle cx="104" cy="97" r="16" strokeWidth="3.5" />
        <path d="M104 89v16M96 97h16" strokeWidth="3.5" />
      </g>
    </svg>
  )
}
