import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import DateField from '../src/widgets/DateField.vue'

describe('DateField (thin forward over BaseDate)', () => {
  it('renders a native date input by default', () => {
    const w = mount(DateField)
    expect(w.find('input').attributes('type')).toBe('date')
  })

  it('forwards format, label and modelValue', () => {
    const w = mount(DateField, {
      props: { format: 'month', label: 'Month', modelValue: '2026-07' },
    })
    expect(w.find('input').attributes('type')).toBe('month')
    expect(w.find('label').text()).toBe('Month')
    expect((w.find('input').element as HTMLInputElement).value).toBe('2026-07')
  })

  it('emits update:modelValue and change', async () => {
    const w = mount(DateField)
    const input = w.find('input')
    await input.setValue('2026-07-06')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2026-07-06'])
    await input.trigger('change')
    expect(w.emitted('change')?.[0]).toEqual(['2026-07-06'])
  })
})
