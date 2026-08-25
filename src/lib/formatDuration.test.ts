import { describe, expect, it } from 'vitest'
import { formatDuration } from './formatDuration'

describe('formatDuration', () => {
  it('pads the seconds, so 1:05 does not read as 1:5', () => {
    expect(formatDuration(65)).toBe('1:05')
  })

  it('reads a minute and a half as 1:30', () => {
    expect(formatDuration(90)).toBe('1:30')
  })

  it('shows under a minute with a leading zero minute', () => {
    expect(formatDuration(9)).toBe('0:09')
  })

  it('shows zero rather than a blank', () => {
    expect(formatDuration(0)).toBe('0:00')
  })

  it('floors a fraction instead of rendering a decimal', () => {
    expect(formatDuration(59.7)).toBe('0:59')
  })

  it('clamps below zero, since a countdown should not go negative', () => {
    expect(formatDuration(-5)).toBe('0:00')
  })
  it('shows hours once there are any, rather than counting minutes past sixty', () => {
    expect(formatDuration(3600)).toBe('1:00:00')
    expect(formatDuration(5403)).toBe('1:30:03')
  })

  it('leaves a rest alone, which is never long enough to need hours', () => {
    expect(formatDuration(1800)).toBe('30:00')
  })
})
