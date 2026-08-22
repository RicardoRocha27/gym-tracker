import { describe, expect, it } from 'vitest'
import { groupByInitial } from './groupByInitial'

const named = (...names: string[]) => names.map((name) => ({ name }))

describe('groupByInitial', () => {
  it('groups a sorted list under one header per letter', () => {
    const groups = groupByInitial(named('Ab Crunch', 'Arnold Press', 'Bench Press'))
    expect(groups.map((g) => g.initial)).toEqual(['A', 'B'])
    expect(groups[0].items).toHaveLength(2)
  })

  it('buckets names that do not start with a letter under #', () => {
    const groups = groupByInitial(named('3/4 Sit-Up', '90/90 Hamstring', 'Ab Crunch'))
    expect(groups.map((g) => g.initial)).toEqual(['#', 'A'])
    expect(groups[0].items).toHaveLength(2)
  })

  it('is case-insensitive about the initial', () => {
    expect(groupByInitial(named('ab wheel', 'Arnold Press'))[0].initial).toBe('A')
  })

  it('repeats a header rather than reordering when the list is not sorted', () => {
    const groups = groupByInitial(named('Ab Crunch', 'Bench Press', 'Arnold Press'))
    expect(groups.map((g) => g.initial)).toEqual(['A', 'B', 'A'])
  })

  it('returns nothing for an empty list', () => {
    expect(groupByInitial([])).toEqual([])
  })
})
