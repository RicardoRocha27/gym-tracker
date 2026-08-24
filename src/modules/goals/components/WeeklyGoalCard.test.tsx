import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import { goalsMessages } from '../i18n'

const useWeeklyGoalProgress = vi.fn()
vi.mock('../hooks/useWeeklyGoalProgress', () => ({
  useWeeklyGoalProgress: () => useWeeklyGoalProgress(),
}))

const { WeeklyGoalCard } = await import('./WeeklyGoalCard')

const state = (over: Record<string, unknown> = {}) => ({
  goal: { id: 'g1', target: 4, pausedAt: null },
  paused: false,
  done: 2,
  target: 4,
  remaining: 2,
  met: false,
  fraction: 0.5,
  daysLeft: 5,
  isPending: false,
  saving: false,
  isError: false,
  setTarget: vi.fn(),
  setPaused: vi.fn(),
  ...over,
})

beforeAll(() => initI18n({ goals: goalsMessages }))

beforeEach(() => {
  vi.clearAllMocks()
  useWeeklyGoalProgress.mockReturnValue(state())
})

const renderCard = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <WeeklyGoalCard />
    </I18nextProvider>,
    { wrapper: withProviders() },
  )

describe('WeeklyGoalCard', () => {
  it('shows this week against the target', () => {
    renderCard()
    expect(screen.getByText('2 of 4 workouts')).toBeTruthy()
  })

  it('says how much is left and how long there is', () => {
    renderCard()
    expect(screen.getByText('2 to go, with 5 days left')).toBeTruthy()
  })

  it('says it plainly on the last day of the week', () => {
    useWeeklyGoalProgress.mockReturnValue(state({ daysLeft: 1, remaining: 1 }))
    renderCard()
    expect(screen.getByText('1 to go, and today is the last day')).toBeTruthy()
  })

  it('marks a met target and stops nagging about what is left', () => {
    useWeeklyGoalProgress.mockReturnValue(state({ done: 4, remaining: 0, met: true, fraction: 1 }))
    renderCard()

    expect(screen.getByText('Target met — 4 of 4 workouts')).toBeTruthy()
    expect(screen.queryByText(/to go/)).toBeNull()
  })

  it('says when the target was beaten rather than capping the count', () => {
    useWeeklyGoalProgress.mockReturnValue(state({ done: 7, remaining: 0, met: true, fraction: 1 }))
    renderCard()
    expect(screen.getByText('7 workouts, past a target of 4')).toBeTruthy()
  })

  it('invites a goal when none is set', () => {
    useWeeklyGoalProgress.mockReturnValue(state({ goal: null, target: 0, fraction: 0 }))
    renderCard()

    expect(screen.getByText('Set a goal')).toBeTruthy()
    expect(screen.queryByText(/of 0 workouts/)).toBeNull()
  })

  it('sets a target through the dialog', async () => {
    const current = state({ goal: null, target: 0 })
    useWeeklyGoalProgress.mockReturnValue(current)
    renderCard()

    await userEvent.click(screen.getByText('Set a goal'))
    const field = await screen.findByLabelText('Workouts per week')
    await userEvent.clear(field)
    await userEvent.type(field, '5')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(current.setTarget).toHaveBeenCalledWith(5)
  })

  it('will not save a target outside what the goal allows', async () => {
    useWeeklyGoalProgress.mockReturnValue(state({ goal: null, target: 0 }))
    renderCard()

    await userEvent.click(screen.getByText('Set a goal'))
    const field = await screen.findByLabelText('Workouts per week')
    await userEvent.clear(field)

    expect(screen.getByRole('button', { name: 'Save' }).hasAttribute('disabled')).toBe(true)
  })

  it('pauses without losing the target', async () => {
    const current = state()
    useWeeklyGoalProgress.mockReturnValue(current)
    renderCard()

    await userEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(current.setPaused).toHaveBeenCalledWith(true)
  })

  it('shows a paused goal as waiting, with its target intact', () => {
    useWeeklyGoalProgress.mockReturnValue(state({ paused: true }))
    renderCard()

    expect(screen.getByText('Paused')).toBeTruthy()
    expect(screen.getByText(/target of 4 a week is waiting/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Resume' })).toBeTruthy()
  })

  it('says nothing while it is still loading', () => {
    useWeeklyGoalProgress.mockReturnValue(state({ isPending: true }))
    const { container } = renderCard()
    expect(container.textContent).toBe('')
  })
})

describe('WeeklyGoalCard without controls', () => {
  const renderPlain = () =>
    render(
      <I18nextProvider i18n={i18n}>
        <WeeklyGoalCard showControls={false} />
      </I18nextProvider>,
      { wrapper: withProviders() },
    )

  it('still reports the week, which is the point of showing it', () => {
    renderPlain()
    expect(screen.getByText('2 of 4 workouts')).toBeTruthy()
  })

  it('offers no editing where a goal is only being reported', () => {
    renderPlain()
    expect(screen.queryByRole('button', { name: 'Change' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
  })

  it('says nothing at all when no goal is set, rather than inviting one here', () => {
    useWeeklyGoalProgress.mockReturnValue(state({ goal: null, target: 0 }))
    const { container } = renderPlain()
    expect(container.textContent).toBe('')
  })
})
