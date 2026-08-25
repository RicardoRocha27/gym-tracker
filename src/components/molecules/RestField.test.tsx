import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RestField } from './RestField'

const renderField = (value: number | null, onChange = vi.fn()) => {
  render(<RestField label="Rest" noneLabel="No rest" value={value} onChange={onChange} />)
  return onChange
}

describe('RestField', () => {
  it('takes seconds, which is what a rest is stored as', () => {
    renderField(150)
    expect((screen.getByLabelText('Rest') as HTMLInputElement).value).toBe('150')
  })

  it('reads them back as minutes, which is what anyone can use at a glance', () => {
    renderField(150)
    expect(screen.getByText('2:30')).toBeTruthy()
  })

  it('explains a blank rather than showing nothing', () => {
    renderField(null)
    expect(screen.getByText('No rest')).toBeTruthy()
  })

  it('says no rest for a zero, since that is what zero means here', () => {
    renderField(0)
    expect(screen.getByText('No rest')).toBeTruthy()
  })

  it('reports what was typed', async () => {
    // One keystroke: the field is controlled, and a spy never feeds the value back, so typing
    // more digits would only ever report the last one.
    const onChange = renderField(null)
    await userEvent.type(screen.getByLabelText('Rest'), '9')

    expect(onChange).toHaveBeenLastCalledWith(9)
  })

  it('reports a cleared field as nothing, not as zero', async () => {
    const onChange = renderField(90)
    await userEvent.clear(screen.getByLabelText('Rest'))

    expect(onChange).toHaveBeenLastCalledWith(null)
  })

  it('will not take a rest longer than the longest one allowed', () => {
    renderField(90)
    expect(screen.getByLabelText('Rest').getAttribute('max')).toBe('1800')
  })
})
