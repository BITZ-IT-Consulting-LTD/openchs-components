import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import DateRange from '../src/widgets/DateRange.vue'

describe('DateRange (composes two BaseDate primitives)', () => {
  it('renders two date inputs labeled From/To by default', () => {
    const w = mount(DateRange)
    const labels = w.findAll('label').map((l) => l.text())
    expect(labels).toEqual(['From', 'To'])
    expect(w.findAll('input')).toHaveLength(2)
  })

  it('forwards fromLabel/toLabel overrides', () => {
    const w = mount(DateRange, { props: { fromLabel: 'Start', toLabel: 'End' } })
    const labels = w.findAll('label').map((l) => l.text())
    expect(labels).toEqual(['Start', 'End'])
  })

  it('emits update:modelValue with the merged {from,to} when "from" changes', async () => {
    const w = mount(DateRange, { props: { modelValue: { from: '', to: '2026-07-31' } } })
    await w.findAll('input')[0].setValue('2026-07-01')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([{ from: '2026-07-01', to: '2026-07-31' }])
  })

  it('emits update:modelValue with the merged {from,to} when "to" changes', async () => {
    const w = mount(DateRange, { props: { modelValue: { from: '2026-07-01', to: '' } } })
    await w.findAll('input')[1].setValue('2026-07-31')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([{ from: '2026-07-01', to: '2026-07-31' }])
  })

  it('caps the "from" field\'s max at the chosen "to" date', () => {
    const w = mount(DateRange, { props: { modelValue: { from: '', to: '2026-07-31' } } })
    expect(w.findAll('input')[0].attributes('max')).toBe('2026-07-31')
  })

  it('floors the "to" field\'s min at the chosen "from" date', () => {
    const w = mount(DateRange, { props: { modelValue: { from: '2026-07-01', to: '' } } })
    expect(w.findAll('input')[1].attributes('min')).toBe('2026-07-01')
  })

  it('renders the error message', () => {
    const w = mount(DateRange, { props: { error: 'Invalid range' } })
    expect(w.find('[role="alert"]').text()).toBe('Invalid range')
  })
})
