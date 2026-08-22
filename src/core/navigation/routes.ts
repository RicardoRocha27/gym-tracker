import type { LucideIcon } from 'lucide-react'
import { BarChart3, Dumbbell, House, User } from 'lucide-react'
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
} as const

export type NavItem = { to: string; labelKey: NavLabelKey; icon: LucideIcon }

// Four, not six: the exercise library is reached from routines, and starting a workout is
// a primary action on Home rather than a tab. Bottom nav stays thumb-sized.
export const navItems: NavItem[] = [
  { to: paths.home, labelKey: 'home', icon: House },
  { to: paths.routines, labelKey: 'routines', icon: Dumbbell },
  { to: paths.progress, labelKey: 'progress', icon: BarChart3 },
  { to: paths.profile, labelKey: 'profile', icon: User },
]
