import {
  Activity,
  Anvil,
  Cable,
  Circle,
  CircleDot,
  Cog,
  Cylinder,
  Dumbbell,
  HandFist,
  Medal,
  PersonStanding,
  Shapes,
  StretchHorizontal,
  Waves,
  Zap,
} from 'lucide-react'
import type { ComponentType } from 'react'
import type { ExerciseCategory } from '../api/types'
import type { Equipment } from '../utils/equipment'
import { BarbellIcon, EzCurlBarIcon, KettlebellIcon } from './GymIcons'

type IconComponent = ComponentType<{ className?: string }>

/**
 * Borrowed from Lucide where something recognisable exists, drawn where the nearest borrow
 * would have said the wrong word -- a barbell is not a dumbbell, a kettlebell is not a
 * notification bell.
 *
 * A few remain approximations chosen for shape: Cylinder for a foam roller, Waves for
 * resistance bands, Cog for a machine.
 */
export const equipmentIcons = {
  barbell: BarbellIcon,
  dumbbell: Dumbbell,
  machine: Cog,
  cable: Cable,
  kettlebells: KettlebellIcon,
  bands: Waves,
  'body only': PersonStanding,
  'medicine ball': CircleDot,
  'exercise ball': Circle,
  'foam roll': Cylinder,
  'e-z curl bar': EzCurlBarIcon,
  other: Shapes,
} as const satisfies Record<Equipment, IconComponent>

export const categoryIcons = {
  strength: BarbellIcon,
  stretching: StretchHorizontal,
  plyometrics: Zap,
  powerlifting: Anvil,
  olympic_weightlifting: Medal,
  strongman: HandFist,
  cardio: Activity,
} as const satisfies Record<ExerciseCategory, IconComponent>
