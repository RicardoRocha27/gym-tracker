import { render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import type { WorkoutDetail } from '../api/types'
import { workoutsMessages } from '../i18n'

const useWorkoutHistory = vi.fn()
vi.mock('../api/queries/useWorkoutHistory', () => ({
  useWorkoutHistory: () => useWorkoutHistory(),
}))

const { RecentWorkouts } = await import('./RecentWorkouts')

const workout = (id: string): WorkoutDetail =>
  ({
    id,
    routine_name: `Routine ${id}`,
    started_at: '2026-08-23T10:00:00Z',
    completed_at: '2026-08-23T11:00:00Z',
    workout_exercises: [],
  }) as unknown as WorkoutDetail

beforeAll(() => initI18n({ workouts: workoutsMessages }))

beforeEach(() => {
  vi.clearAllMocks()
  useWorkoutHistory.mockReturnValue({
    workouts: ['a', 'b', 'c', 'd', 'e'].map(workout),
    isPending: false,
  })
})

const renderSection = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <RecentWorkouts />
    </I18nextProvider>,
    { wrapper: withProviders() },
  )

describe('RecentWorkouts', () => {
  it('shows only the last few, since the full list has its own page', () => {
    renderSection()
    expect(screen.getByText('Routine a')).toBeTruthy()
    expect(screen.queryByText('Routine d')).toBeNull()
  })

  it('offers a way to the rest of them', () => {
    renderSection()
    expect(screen.getByRole('link', { name: 'See all' }).getAttribute('href')).toBe('/workouts')
  })

  it('says what to do when there is no history yet', () => {
    useWorkoutHistory.mockReturnValue({ workouts: [], isPending: false })
    renderSection()
    expect(screen.getByText('Finish a workout and it will show up here.')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'See all' })).toBeNull()
  })
})
