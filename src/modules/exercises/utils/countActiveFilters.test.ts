import { describe, expect, it } from 'vitest'
import { emptyFilters } from '../api/types'
import { countActiveFilters } from './countActiveFilters'

describe('countActiveFilters', () => {
  it('counts nothing when nothing is set', () => {
    expect(countActiveFilters(emptyFilters)).toBe(0)
  })

  it('ignores the search term, which has its own visible field', () => {
    expect(countActiveFilters({ ...emptyFilters, search: 'bench' })).toBe(0)
  })

  it('counts each narrowing filter once', () => {
    expect(countActiveFilters({ ...emptyFilters, muscleGroup: 'arms' })).toBe(1)
    expect(countActiveFilters({ ...emptyFilters, favouritesOnly: true })).toBe(1)
    expect(countActiveFilters({ ...emptyFilters, customOnly: true })).toBe(1)
    expect(
      countActiveFilters({
        ...emptyFilters,
        favouritesOnly: true,
        muscleGroup: 'legs',
        equipment: 'barbell',
        category: 'strength',
      }),
    ).toBe(4)
    expect(countActiveFilters({ ...emptyFilters, favouritesOnly: true, customOnly: true })).toBe(2)
  })
})
