import type { MuscleGroup } from '../utils/muscleGroups'

/**
 * A body with one region lit. Drawn by hand because no icon set covers muscle groups, and
 * these are the only filter values with nothing to borrow.
 *
 * Chest and back would be the same silhouette from the front, so back is drawn from behind
 * -- two blades either side of a spine -- which is what makes the pair distinguishable at
 * this size.
 */
export function MuscleGroupIcon({ group }: { group: MuscleGroup }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" role="presentation" fill="none">
      {/* the figure, kept faint so the lit region reads first */}
      <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.3">
        <circle cx="12" cy="3.6" r="2" />
        <path d="M8.6 7h6.8l-.6 7H9.2z" />
        <path d="M8.6 7 6.2 9.6 5.4 14M15.4 7l2.4 2.6.8 4.4" />
        <path d="M10.3 14 9.7 21M13.7 14l.6 7" />
      </g>

      <g fill="currentColor">
        {group === 'chest' && <path d="M9.3 7.6h5.4l-.2 2.8H9.5z" rx="1" />}

        {group === 'back' && (
          <>
            <path d="M9.4 7.7h2.1l-.2 3.1H9.6z" />
            <path d="M12.5 7.7h2.1l.2 3.1h-2.1z" />
            <rect x="11.8" y="7.4" width="0.5" height="6" opacity="0.55" />
          </>
        )}

        {group === 'shoulders' && (
          <>
            <circle cx="8.1" cy="7.6" r="1.7" />
            <circle cx="15.9" cy="7.6" r="1.7" />
          </>
        )}

        {group === 'arms' && (
          <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none">
            <path d="M8.6 7.4 6.4 9.8l-.8 4" />
            <path d="M15.4 7.4l2.2 2.4.8 4" />
          </g>
        )}

        {group === 'core' && (
          <>
            <path d="M9.7 10.9h4.6l-.3 2.8h-4z" />
            <rect x="9.4" y="12.1" width="5.2" height="0.45" opacity="0.5" />
          </>
        )}

        {group === 'legs' && (
          <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none">
            <path d="M10.3 14.2 9.7 20.8" />
            <path d="M13.7 14.2l.6 6.6" />
          </g>
        )}
      </g>
    </svg>
  )
}
