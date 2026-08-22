import { describe, expect, it } from 'vitest'
import { escapeLikePattern } from './escapeLikePattern'

describe('escapeLikePattern', () => {
  it('escapes ilike wildcards so a search means what it says', () => {
    expect(escapeLikePattern('50%')).toBe('50\\%')
    expect(escapeLikePattern('bench_press')).toBe('bench\\_press')
  })

  it('escapes the escape character itself', () => {
    expect(escapeLikePattern('a\\b')).toBe('a\\\\b')
  })

  it('leaves ordinary text alone', () => {
    expect(escapeLikePattern('bench press')).toBe('bench press')
  })
})
