import { describe, expect, it } from 'vitest'
import { describeRest } from './describeRest'

const sets = (...rests: (number | null)[]) => rests.map((rest_seconds) => ({ rest_seconds }))

describe('describeRest', () => {
  it('reads as one number when every set agrees', () => {
    expect(describeRest(sets(90, 90, 90))).toEqual({ kind: 'same', seconds: 90 })
  })

  it('reads as varying when they do not', () => {
    expect(describeRest(sets(60, 180, 90))).toEqual({ kind: 'varies' })
  })

  it('ignores the last set, which usually plans no rest at all', () => {
    // Otherwise every exercise in every routine would read as varying.
    expect(describeRest(sets(90, 90, null))).toEqual({ kind: 'same', seconds: 90 })
  })

  it('reads a single set by its own rest', () => {
    expect(describeRest(sets(120))).toEqual({ kind: 'same', seconds: 120 })
  })

  it('says none when nothing rests', () => {
    expect(describeRest(sets(null, null))).toEqual({ kind: 'none' })
    expect(describeRest([])).toEqual({ kind: 'none' })
  })

  it('does not call a single set with no rest a variation', () => {
    expect(describeRest(sets(null))).toEqual({ kind: 'none' })
  })
})
