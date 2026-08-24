import { authMessages } from '@/core/auth/i18n'
import { initI18n } from '@/core/i18n/config'
import { navigationMessages } from '@/core/navigation/i18n'
import { exercisesMessages } from '@/modules/exercises/i18n'
import { goalsMessages } from '@/modules/goals/i18n'
import { progressMessages } from '@/modules/progress/i18n'
import { routinesMessages } from '@/modules/routines/i18n'
import { workoutsMessages } from '@/modules/workouts/i18n'

// app/ is the only layer allowed to know every feature, so the namespace list lives here.
// A new slice adds one line; core/i18n never learns any feature's name.
export const i18nReady = initI18n({
  auth: authMessages,
  navigation: navigationMessages,
  exercises: exercisesMessages,
  goals: goalsMessages,
  progress: progressMessages,
  routines: routinesMessages,
  workouts: workoutsMessages,
})
