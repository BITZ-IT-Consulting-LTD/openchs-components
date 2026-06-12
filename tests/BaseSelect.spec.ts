import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseSelect from '../src/primitives/BaseSelect.vue'
import type { SelectOption } from '../src/primitives/types'

const options: SelectOption[] = [
  { value: '1', label: 'One' },
  { value: '2', label: 'Two' },
  { value: '3', label: 'Three' },
]

describe('BaseSelect (presentational primitive)', () => {
  it('renders the placeholder when nothing is selected', () => {
    const w = mount(BaseSelect, { props: { options, placeholder: 'Pick…' } })
    expect(w.find('.ochs-select__value').text()).toBe('Pick…')
  })

  it('opens on click and lists the options', async () => {
    const w = mount(BaseSelect, { props: { options } })
    await w.find('.ochs-select__control').trigger('click')
    expect(w.findAll('.ochs-select__option')).toHaveLength(3)
  })

  it('emits update:modelValue and change with the chosen value (single)', async () => {
    const w = mount(BaseSelect, { props: { options } })
    await w.find('.ochs-select__control').trigger('click')
    await w.findAll('.ochs-select__option')[1].trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2'])
    expect(w.emitted('change')?.[0]).toEqual(['2', { value: '2', label: 'Two' }])
  })

  it('emits an open event so a container can lazy-load', async () => {
    const w = mount(BaseSelect, { props: { options } })
    await w.find('.ochs-select__control').trigger('click')
    expect(w.emitted('open')).toHaveLength(1)
  })

  it('shows the selected label as display text', () => {
    const w = mount(BaseSelect, { props: { options, modelValue: '3' } })
    expect(w.find('.ochs-select__value').text()).toBe('Three')
  })

  it('accumulates values in multiple mode', async () => {
    const w = mount(BaseSelect, { props: { options, multiple: true, modelValue: ['1'] } })
    await w.find('.ochs-select__control').trigger('click')
    await w.findAll('.ochs-select__option')[1].trigger('click')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['1', '2']])
  })

  it('does not open when disabled', async () => {
    const w = mount(BaseSelect, { props: { options, disabled: true } })
    await w.find('.ochs-select__control').trigger('click')
    expect(w.find('.ochs-select__menu').exists()).toBe(false)
  })
})
