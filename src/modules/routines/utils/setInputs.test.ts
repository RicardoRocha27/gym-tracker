import { describe, expect, it } from 'vitest'
import { setInputsFor } from './setInputs'

describe('setInputsFor', () => {
  it('plans loaded work as weight and reps', () => {
    expect(setInputsFor('weight_reps')).toEqual({ reps: true, weight: true, seconds: false })
  })

  it('plans assisted work the same way, since the load is still a number', () => {
    expect(setInputsFor('assisted_weight')).toEqual({ reps: true, weight: true, seconds: false })
  })

  it('plans bodyweight work as reps alone', () => {
    expect(setInputsFor('reps')).toEqual({ reps: true, weight: false, seconds: false })
  })

  it('plans timed and distance work as seconds', () => {
    expect(setInputsFor('time')).toEqual({ reps: false, weight: false, seconds: true })
    expect(setInputsFor('distance_time')).toEqual({ reps: false, weight: false, seconds: true })
  })

  it('falls back to weight and reps for a format it does not know', () => {
    expect(setInputsFor('something_new')).toEqual({ reps: true, weight: true, seconds: false })
  })
})
