import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import { workoutsMessages } from '../i18n'

const useTrainingCalendar = vi.fn()
vi.mock('../hooks/useTrainingCalendar', () => ({
  useTrainingCalendar: () => useTrainingCalendar(),
}))

const { TrainingCalendar } = await import('./TrainingCalendar')

const week = (start: number, month = 8) =>
  Array.from({ length: 7 }, (_, index) => ({
    key: `2026-${String(month).padStart(2, '0')}-${String(start + index).padStart(2, '0')}`,
    day: start + index,
    inMonth: true,
  }))

const state = (over: Record<string, unknown> = {}) => ({
  year: 2026,
  month: 8,
  weeks: [week(17)],
  byDay: new Map([
    ['2026-08-19', [{ workoutId: 'w1', startedAt: '2026-08-19T10:00:00Z', routineName: 'Push' }]],
  ]),
  trainedThisMonth: 1,
  isPending: false,
  todayKey: '2026-08-21',
  canGoForward: false,
  goBack: vi.fn(),
  goForward: vi.fn(),
  ...over,
})

beforeAll(() => initI18n({ workouts: workoutsMessages }))

beforeEach(() => {
  vi.clearAllMocks()
  useTrainingCalendar.mockReturnValue(state())
})

const renderCalendar = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <TrainingCalendar />
    </I18nextProvider>,
    { wrapper: withProviders() },
  )

describe('TrainingCalendar', () => {
  it('makes a trained day a link to that session', () => {
    renderCalendar()
    const link = screen.getByRole('link')
    expect(link.getAttribute('href')).toBe('/workouts/w1')
    expect(link.textContent).toBe('19')
  })

  it('names the day and its routine, so the link is not a bare number', () => {
    renderCalendar()
    expect(screen.getByRole('link').getAttribute('aria-label')).toContain('Push')
  })

  it('leaves an untrained day as text, since there is nothing to press', () => {
    renderCalendar()
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByText('18')).toBeTruthy()
  })

  it('counts the days trained this month', () => {
    renderCalendar()
    expect(screen.getByText('Trained 1 day')).toBeTruthy()
  })

  it('says so when the month is still empty', () => {
    useTrainingCalendar.mockReturnValue(state({ byDay: new Map(), trainedThisMonth: 0 }))
    renderCalendar()
    expect(screen.getByText('No sessions this month yet.')).toBeTruthy()
  })

  it('pages back a month', async () => {
    const current = state()
    useTrainingCalendar.mockReturnValue(current)
    renderCalendar()

    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(current.goBack).toHaveBeenCalled()
  })

  it('will not page past the current month', () => {
    renderCalendar()
    expect(screen.getByRole('button', { name: 'Next month' }).hasAttribute('disabled')).toBe(true)
  })

  it('shows seven weekday headings even where the narrow labels repeat', () => {
    renderCalendar()
    // English narrow weekdays are M T W T F S S -- two Ts and two Ss.
    const headings = screen.getByText('19').closest('div')?.parentElement?.firstElementChild
    expect(headings?.children).toHaveLength(7)
  })
})
