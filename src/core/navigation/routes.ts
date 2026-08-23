import type { LucideIcon } from 'lucide-react'
import { BarChart3, Dumbbell, House, LibraryBig, User } from 'lucide-react'
import type { navigationMessages } from './i18n'

/** Only a key this namespace actually has -- a typo is a type error, not fallback text. */
export type NavLabelKey = keyof typeof navigationMessages.en

export const paths = {
  home: '/',
  routines: '/routines',
  exercises: '/exercises',
  progress: '/progress',
  profile: '/profile',
  signIn: '/sign-in',
  newExercise: '/exercises/new',
  newRoutine: '/routines/new',
  workout: '/workout',
  workouts: '/workouts',
} as const

export type NavItem = { to: string; labelKey: NavLabelKey; icon: LucideIcon }

// Five, the platform maximum for a bottom bar. The library earns a tab because it is a
// browse destination in its own right -- you look up a movement to check form or see your
// history on it, not only while building a routine. Starting a workout stays a primary
// action on Home rather than becoming a sixth tab.
export const navItems: NavItem[] = [
  { to: paths.home, labelKey: 'home', icon: House },
  { to: paths.routines, labelKey: 'routines', icon: Dumbbell },
  { to: paths.exercises, labelKey: 'exercises', icon: LibraryBig },
  { to: paths.progress, labelKey: 'progress', icon: BarChart3 },
  { to: paths.profile, labelKey: 'profile', icon: User },
]
