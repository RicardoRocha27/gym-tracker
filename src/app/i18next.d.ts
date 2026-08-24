import type { authMessages } from '@/core/auth/i18n'
import type { navigationMessages } from '@/core/navigation/i18n'
import type { exercisesMessages } from '@/modules/exercises/i18n'
import type { goalsMessages } from '@/modules/goals/i18n'
import type { progressMessages } from '@/modules/progress/i18n'
import type { routinesMessages } from '@/modules/routines/i18n'
import type { workoutsMessages } from '@/modules/workouts/i18n'

// The type-level twin of app/i18n.ts, and here for the same reason: app/ is the only layer
// allowed to know every feature, so it owns both the runtime namespace list and this one.
// A module augmentation is picked up project-wide wherever it lives.
//
// English is the reference shape -- the i18n test asserts the other languages match it, so
// a key added to en.json and forgotten elsewhere fails as a test rather than as silent
// fallback text in production.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: false
    resources: {
      auth: typeof authMessages.en
      navigation: typeof navigationMessages.en
      exercises: typeof exercisesMessages.en
      goals: typeof goalsMessages.en
      progress: typeof progressMessages.en
      routines: typeof routinesMessages.en
      workouts: typeof workoutsMessages.en
    }
  }
}
