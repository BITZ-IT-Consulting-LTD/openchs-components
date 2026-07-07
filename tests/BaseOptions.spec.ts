import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseOptions from '../src/primitives/BaseOptions.vue'
import type { SelectOption } from '../src/primitives/types'

const options: SelectOption[] = [
  { value: '1', label: 'One' },
  { value: '2', label: 'Two' },
  { value: '3', label: 'Three' },
]

describe('BaseOptions (presentational primitive)', () => {
  it('renders one radio per option by default (multiple=false)', () => {
    const w = mount(BaseOptions, { props: { options } })
    expect(w.findAll('input[type="radio"]')).toHaveLength(3)
    expect(w.findAll('input[type="checkbox"]')).toHaveLength(0)
  })

  it('renders checkboxes when multiple=true', () => {
    const w = mount(BaseOptions, { props: { options, multiple: true } })
    expect(w.findAll('input[type="checkbox"]')).toHaveLength(3)
  })

  it('radio mode: selecting an option replaces the value', async () => {
    const w = mount(BaseOptions, { props: { options } })
    await w.findAll('input[type="radio"]')[1].setValue(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['2'])
    expect(w.emitted('change')?.[0]).toEqual(['2', { value: '2', label: 'Two' }])
  })

  it('checkbox mode: selecting options accumulates the value', async () => {
    const w = mount(BaseOptions, { props: { options, multiple: true, modelValue: ['1'] } })
    await w.findAll('input[type="checkbox"]')[1].setValue(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['1', '2']])
  })

  it('checkbox mode: unchecking an option removes it from the value', async () => {
    const w = mount(BaseOptions, { props: { options, multiple: true, modelValue: ['1', '2'] } })
    await w.findAll('input[type="checkbox"]')[0].setValue(false)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['2']])
  })

  it('marks the currently selected radio as checked', () => {
    const w = mount(BaseOptions, { props: { options, modelValue: '2' } })
    const radios = w.findAll('input[type="radio"]')
    expect((radios[0].element as HTMLInputElement).checked).toBe(false)
    expect((radios[1].element as HTMLInputElement).checked).toBe(true)
  })

  it('disables all controls when disabled', () => {
    const w = mount(BaseOptions, { props: { options, disabled: true } })
    for (const input of w.findAll('input')) {
      expect(input.attributes('disabled')).toBeDefined()
    }
  })

  it('renders the error message', () => {
    const w = mount(BaseOptions, { props: { options, error: 'Pick one' } })
    expect(w.find('[role="alert"]').text()).toBe('Pick one')
  })

  it('two BaseOptions in the same app do not share native radio group exclusivity', () => {
    // Two separate `mount()` calls are two separate Vue apps, so useId() trivially restarts at
    // 'v-0' for each — that's not the bug this guards against. The real invariant is two
    // instances *within one app tree* (the actual on-page scenario), which must get distinct
    // generated ids from the same useId() sequence.
    const w = mount({
      components: { BaseOptions },
      template: '<div><BaseOptions :options="options" /><BaseOptions :options="options" /></div>',
      data() {
        return { options }
      },
    })
    const radios = w.findAll('input[type="radio"]')
    const nameA = radios[0].attributes('name')
    const nameB = radios[options.length].attributes('name')
    expect(nameA).toBeTruthy()
    expect(nameB).toBeTruthy()
    expect(nameA).not.toBe(nameB)
  })
})
