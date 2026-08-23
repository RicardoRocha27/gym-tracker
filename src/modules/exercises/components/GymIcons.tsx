/**
 * The three pieces of equipment with an unmistakable silhouette and no Lucide equivalent.
 *
 * Drawn rather than borrowed because the nearest borrows were actively misleading: Lucide's
 * Dumbbell is a short-barred dumbbell, so using it for a barbell said the wrong word; Bell
 * is a notification bell; WavesHorizontal is water. Stroke weight and caps follow Lucide so
 * they sit alongside the borrowed icons without looking imported.
 */
const props = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export function BarbellIcon({ className }: { className?: string }) {
  return (
    <svg {...props} className={className} role="presentation">
      <path d="M2.5 12h19" />
      <path d="M6 8.5v7M18 8.5v7" />
      <path d="M8.6 10v4M15.4 10v4" />
    </svg>
  )
}

export function KettlebellIcon({ className }: { className?: string }) {
  return (
    <svg {...props} className={className} role="presentation">
      <path d="M9.2 9.2a2.9 2.9 0 0 1 5.6 0" />
      <circle cx="12" cy="15.2" r="5" />
    </svg>
  )
}

export function EzCurlBarIcon({ className }: { className?: string }) {
  return (
    <svg {...props} className={className} role="presentation">
      <path d="M2.5 12h4.4l1.7-2.4 1.7 2.4 1.7-2.4 1.7 2.4h4.6" />
      <path d="M5.4 9.5v5M18.6 9.5v5" />
    </svg>
  )
}
