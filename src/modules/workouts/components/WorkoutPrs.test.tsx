import { render, screen } from '@testing-library/react'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, describe, expect, it } from 'vitest'
import { i18n, initI18n } from '@/core/i18n/config'
import type { WorkoutPr } from '../api/actions/fetchWorkoutPrs'
import { workoutsMessages } from '../i18n'
import { WorkoutPrs } from './WorkoutPrs'

beforeAll(() => initI18n({ workouts: workoutsMessages }))

const pr = (over: Partial<WorkoutPr> = {}): WorkoutPr => ({
  exerciseId: 'x1',
  exerciseName: 'Bench',
  kind: 'weight',
  value: 62.5,
  previousBest: 60,
  ...over,
})

const renderPrs = (prs: WorkoutPr[]) =>
  render(
    <I18nextProvider i18n={i18n}>
      <WorkoutPrs prs={prs} />
    </I18nextProvider>,
  )

describe('WorkoutPrs', () => {
  it('says nothing when the session beat nothing', () => {
    const { container } = renderPrs([])
    expect(container.textContent).toBe('')
  })

  it('names the exercise and what it beat', () => {
    renderPrs([pr()])
    expect(screen.getByText('Bench')).toBeTruthy()
    expect(screen.getByText('62.5 kg, up from 60 kg')).toBeTruthy()
  })

  it('reads a time record as a duration', () => {
    renderPrs([pr({ kind: 'seconds', exerciseName: 'Plank', value: 90, previousBest: 60 })])
    expect(screen.getByText('1:30, up from 1:00')).toBeTruthy()
  })

  it('does not print an estimate to four decimal places', () => {
    renderPrs([pr({ kind: 'e1rm', value: 126.66666666, previousBest: 116.66666666 })])
    expect(screen.getByText(/126\.7 kg/)).toBeTruthy()
  })

  it('lists one entry per exercise that beat something', () => {
    renderPrs([
      pr(),
      pr({ exerciseId: 'x2', exerciseName: 'Row', kind: 'reps', value: 12, previousBest: 10 }),
    ])
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})
