import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseDate from '../src/primitives/BaseDate.vue'

describe('BaseDate (presentational primitive)', () => {
  it('renders type="date" by default', () => {
    const w = mount(BaseDate)
    expect(w.find('input').attributes('type')).toBe('date')
  })

  it('renders type="month" for format=month', () => {
    const w = mount(BaseDate, { props: { format: 'month' } })
    expect(w.find('input').attributes('type')).toBe('month')
  })

  it('renders type="datetime-local" for format=datetime', () => {
    const w = mount(BaseDate, { props: { format: 'datetime' } })
    expect(w.find('input').attributes('type')).toBe('datetime-local')
  })

  it('emits update:modelValue on input and change on change', async () => {
    const w = mount(BaseDate)
    const input = w.find('input')
    await input.setValue('2026-07-06')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2026-07-06'])
    await input.trigger('change')
    expect(w.emitted('change')?.[0]).toEqual(['2026-07-06'])
  })

  it('renders label via BaseField and links it to the control', () => {
    const w = mount(BaseDate, { props: { label: 'Date of birth' } })
    const label = w.find('label')
    const input = w.find('input')
    expect(label.text()).toBe('Date of birth')
    expect(label.attributes('for')).toBe(input.attributes('id'))
  })

  it('forwards min/max', () => {
    const w = mount(BaseDate, { props: { min: '2026-01-01', max: '2026-12-31' } })
    const input = w.find('input')
    expect(input.attributes('min')).toBe('2026-01-01')
    expect(input.attributes('max')).toBe('2026-12-31')
  })

  it('disables the control', () => {
    const w = mount(BaseDate, { props: { disabled: true } })
    expect(w.find('input').attributes('disabled')).toBeDefined()
  })
})
