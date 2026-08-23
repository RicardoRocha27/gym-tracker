import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import { withProviders } from '@/test/providers'
import { progressMessages } from '../i18n'

const useProgressSelection = vi.fn()
vi.mock('../hooks/useProgressSelection', () => ({
  useProgressSelection: () => useProgressSelection(),
}))
vi.mock('@/core/boot/useHideSplash', () => ({ useHideSplash: () => {} }))
// Recharts measures its container, which jsdom gives no size, so the chart itself is stubbed.
vi.mock('./ExerciseTrendChart', () => ({
  ExerciseTrendChart: () => <div data-testid="chart" />,
}))

const { ProgressPage } = await import('./ProgressPage')

const state = (over: Record<string, unknown> = {}) => ({
  exercises: [
    {
      exerciseId: 'x1',
      name: 'Bench',
      trackingFormat: 'weight_reps',
      sessions: 2,
      lastPerformedAt: '',
    },
  ],
  selected: {
    exerciseId: 'x1',
    name: 'Bench',
    trackingFormat: 'weight_reps',
    sessions: 2,
    lastPerformedAt: '',
  },
  metric: 'e1rm',
  available: ['e1rm', 'weight', 'volume'],
  series: [
    { performedAt: '2026-08-01T10:00:00Z', value: 80 },
    { performedAt: '2026-08-08T10:00:00Z', value: 88 },
  ],
  change: { from: 80, to: 88, percent: 10 },
  sessions: 2,
  isPending: false,
  pointsPending: false,
  selectExercise: vi.fn(),
  selectMetric: vi.fn(),
  ...over,
})

beforeAll(() => initI18n({ progress: progressMessages }))

beforeEach(() => vi.clearAllMocks())

const renderPage = () =>
  render(
    <I18nextProvider i18n={i18n}>
      <ProgressPage />
    </I18nextProvider>,
    { wrapper: withProviders(['/progress']) },
  )

describe('ProgressPage', () => {
  it('says what changed, which is the question a chart is opened to answer', () => {
    useProgressSelection.mockReturnValue(state())
    renderPage()
    expect(screen.getByText('Up 10% since the first session')).toBeTruthy()
  })

  it('reads a fall as a fall rather than a negative rise', () => {
    useProgressSelection.mockReturnValue(state({ change: { from: 100, to: 90, percent: -10 } }))
    renderPage()
    expect(screen.getByText('Down 10% since the first session')).toBeTruthy()
  })

  it('offers only the measures the exercise can show', () => {
    useProgressSelection.mockReturnValue(state({ available: ['seconds'], metric: 'seconds' }))
    renderPage()
    const options = screen.getAllByRole('option').map((option) => option.textContent)
    expect(options).toContain('Longest hold')
    expect(options).not.toContain('Heaviest set')
  })

  it('changes exercise when one is chosen', async () => {
    const current = state({
      exercises: [
        {
          exerciseId: 'x1',
          name: 'Bench',
          trackingFormat: 'weight_reps',
          sessions: 2,
          lastPerformedAt: '',
        },
        {
          exerciseId: 'x2',
          name: 'Row',
          trackingFormat: 'weight_reps',
          sessions: 1,
          lastPerformedAt: '',
        },
      ],
    })
    useProgressSelection.mockReturnValue(current)
    renderPage()

    await userEvent.selectOptions(screen.getByLabelText('Exercise'), 'x2')
    expect(current.selectExercise).toHaveBeenCalledWith('x2')
  })

  it('explains an empty history instead of drawing an empty chart', () => {
    useProgressSelection.mockReturnValue(state({ selected: undefined }))
    renderPage()
    expect(screen.getByText('Nothing to chart yet')).toBeTruthy()
    expect(screen.queryByTestId('chart')).toBeNull()
  })

  it('says so when this exercise was never measured the chosen way', () => {
    useProgressSelection.mockReturnValue(state({ series: [], change: null }))
    renderPage()
    expect(screen.getByText('No sessions measured this way yet.')).toBeTruthy()
    expect(screen.queryByTestId('chart')).toBeNull()
  })

  it('names the estimate as an estimate', () => {
    useProgressSelection.mockReturnValue(state())
    renderPage()
    expect(screen.getByText(/Estimated from weight and reps/)).toBeTruthy()
  })
})
