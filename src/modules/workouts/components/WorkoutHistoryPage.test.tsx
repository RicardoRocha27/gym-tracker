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
vi.mock('@/core/boot/useHideSplash', () => ({ useHideSplash: () => {} }))

// jsdom has no IntersectionObserver; this stub lets the test drive intersection.
let trigger: (entries: { isIntersecting: boolean }[]) => void = () => {}

const { WorkoutHistoryPage } = await import('./WorkoutHistoryPage')

const workout = (
  id: string,
  name: string,
  routine: { id: string; name: string; created_at: string; updated_at: string } | null = {
    id: 'r1',
    name,
    created_at: '2026-07-01T10:00:00Z',
    updated_at: '2026-08-01T10:00:00Z',
  },
): WorkoutDetail =>
  ({
    id,
    routine,
    routine_name: name,
    started_at: '2026-08-23T10:00:00Z',
    completed_at: '2026-08-23T11:00:00Z',
    workout_exercises: [
      {
        id: `${id}e1`,
        exercise_name: 'Bench',
        workout_sets: [
          {
            id: `${id}s1`,
            weight: 60,
            reps: 10,
            is_warmup: false,
            completed_at: '2026-08-23T10:10:00Z',
          },
        ],
      },
    ],
  }) as unknown as WorkoutDetail

beforeAll(() => initI18n({ workouts: workoutsMessages }))

beforeEach(() => {
  vi.clearAllMocks()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        trigger = callback
      }
      observe = vi.fn()
      disconnect = vi.fn()
    },
  )
  useWorkoutHistory.mockReturnValue({
    workouts: [workout('w1', 'Push'), workout('w2', 'Pull')],
    isPending: false,
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: vi.fn(),
  })
})

const renderPage = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <WorkoutHistoryPage />
    </I18nextProvider>,
    { wrapper: withProviders() },
  )

describe('WorkoutHistoryPage', () => {
  it('lists the workouts, newest first as they arrive', () => {
    renderPage()
    const links = screen.getAllByRole('link').map((link) => link.textContent)
    expect(links.some((text) => text?.includes('Push'))).toBe(true)
    expect(links.some((text) => text?.includes('Pull'))).toBe(true)
  })

  it('links each workout to its own page', () => {
    renderPage()
    const link = screen.getAllByRole('link').find((l) => l.textContent?.includes('Push'))
    expect(link?.getAttribute('href')).toBe('/workouts/w1')
  })

  it('shows what each workout amounted to without opening it', () => {
    renderPage()
    expect(screen.getAllByText(/600 kg/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/1:00:00/).length).toBeGreaterThan(0)
  })

  it('explains an empty history rather than showing a bare list', () => {
    useWorkoutHistory.mockReturnValue({
      workouts: [],
      isPending: false,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: vi.fn(),
    })
    renderPage()
    expect(screen.getByText('No workouts yet')).toBeTruthy()
  })

  it('asks for the next page when the end of the list comes into view', () => {
    const fetchNextPage = vi.fn()
    useWorkoutHistory.mockReturnValue({
      workouts: [workout('w1', 'Push')],
      isPending: false,
      hasNextPage: true,
      isFetchingNextPage: false,
      fetchNextPage,
    })
    renderPage()

    trigger([{ isIntersecting: true }])
    expect(fetchNextPage).toHaveBeenCalled()
  })

  it('does not ask again while a page is already loading', () => {
    const fetchNextPage = vi.fn()
    useWorkoutHistory.mockReturnValue({
      workouts: [workout('w1', 'Push')],
      isPending: false,
      hasNextPage: true,
      isFetchingNextPage: true,
      fetchNextPage,
    })
    renderPage()

    trigger([{ isIntersecting: true }])
    expect(fetchNextPage).not.toHaveBeenCalled()
  })
})

describe('what became of the routine', () => {
  const show = (workouts: WorkoutDetail[]) => {
    useWorkoutHistory.mockReturnValue({
      workouts,
      isPending: false,
      hasNextPage: false,
      isFetchingNextPage: false,
      fetchNextPage: vi.fn(),
    })
    renderPage()
  }

  it('says nothing when the routine is as it was', () => {
    show([workout('w1', 'Push')])
    expect(screen.queryByText('Routine changed')).toBeNull()
    expect(screen.queryByText('Routine deleted')).toBeNull()
  })

  it('marks a workout whose routine was deleted', () => {
    show([workout('w1', 'Push', null)])
    expect(screen.getByText('Routine deleted')).toBeTruthy()
  })

  it('marks a workout whose routine was edited afterwards', () => {
    show([
      workout('w1', 'Push', {
        id: 'r1',
        name: 'Push',
        created_at: '2026-07-01T10:00:00Z',
        updated_at: '2026-08-24T10:00:00Z',
      }),
    ])
    expect(screen.getByText('Routine changed')).toBeTruthy()
  })

  it('still shows what the workout itself recorded, which the routine cannot change', () => {
    show([workout('w1', 'Push', null)])
    expect(screen.getByText('Push')).toBeTruthy()
    expect(screen.getAllByText(/600 kg/).length).toBeGreaterThan(0)
  })
})
