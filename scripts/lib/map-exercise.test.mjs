import { describe, expect, it } from 'vitest'
import {
  categoryEnum,
  defaultRestSeconds,
  isUnilateral,
  mapExercise,
  trackingFormat,
} from './map-exercise.mjs'

describe('trackingFormat', () => {
  it('logs loaded strength work as weight and reps', () => {
    expect(
      trackingFormat({ name: 'Barbell Squat', category: 'strength', equipment: 'barbell' }),
    ).toBe('weight_reps')
  })

  it('logs bodyweight work as reps only', () => {
    expect(trackingFormat({ name: 'Pullups', category: 'strength', equipment: 'body only' })).toBe(
      'reps',
    )
  })

  it('treats missing equipment as bodyweight rather than loaded', () => {
    expect(trackingFormat({ name: 'Burpee', category: 'plyometrics', equipment: null })).toBe(
      'reps',
    )
  })

  it('separates distance cardio from timed cardio', () => {
    expect(
      trackingFormat({ name: 'Running, Treadmill', category: 'cardio', equipment: 'machine' }),
    ).toBe('distance_time')
    expect(trackingFormat({ name: 'Rope Jumping', category: 'cardio', equipment: 'other' })).toBe(
      'time',
    )
  })

  it('recognises assisted machines before the equipment check', () => {
    expect(
      trackingFormat({ name: 'Assisted Pull-Up', category: 'strength', equipment: 'machine' }),
    ).toBe('assisted_weight')
  })
})

describe('defaultRestSeconds', () => {
  it('rests longer for compounds than isolations', () => {
    expect(defaultRestSeconds({ category: 'strength', mechanic: 'compound' })).toBe(120)
    expect(defaultRestSeconds({ category: 'strength', mechanic: 'isolation' })).toBe(60)
  })

  it('rests longest for maximal work', () => {
    expect(defaultRestSeconds({ category: 'powerlifting', mechanic: 'compound' })).toBe(180)
  })
})

describe('isUnilateral', () => {
  it.each(['One-Arm Dumbbell Row', 'Single-Leg Deadlift', 'Alternating Curl'])(
    'detects %s',
    (name) => {
      expect(isUnilateral({ name })).toBe(true)
    },
  )

  it('leaves bilateral lifts alone', () => {
    expect(isUnilateral({ name: 'Barbell Bench Press' })).toBe(false)
  })
})

describe('categoryEnum', () => {
  it('snake_cases multi-word categories to match the enum', () => {
    expect(categoryEnum({ category: 'olympic weightlifting' })).toBe('olympic_weightlifting')
  })

  it('leaves single-word categories alone', () => {
    expect(categoryEnum({ category: 'strength' })).toBe('strength')
  })
})

describe('mapExercise', () => {
  it('fills the gaps the dataset leaves null', () => {
    expect(
      mapExercise({
        id: 'Some_Lift',
        name: 'Some Lift',
        category: 'strength',
        equipment: null,
        level: 'beginner',
        mechanic: null,
        force: null,
        primaryMuscles: ['chest'],
      }),
    ).toMatchObject({
      slug: 'Some_Lift',
      equipment: 'other',
      mechanic: null,
      secondary_muscles: [],
      instructions: [],
      images: [],
    })
  })
})
