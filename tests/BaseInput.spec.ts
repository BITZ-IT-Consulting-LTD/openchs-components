import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseInput from '../src/primitives/BaseInput.vue'

describe('BaseInput (presentational primitive)', () => {
  it('renders a native <input type="text"> by default', () => {
    const w = mount(BaseInput)
    const input = w.find('input.ochs-input__control')
    expect(input.exists()).toBe(true)
    expect(input.attributes('type')).toBe('text')
  })

  it('renders a native <input type="number"> when type=number', () => {
    const w = mount(BaseInput, { props: { type: 'number' } })
    expect(w.find('input.ochs-input__control').attributes('type')).toBe('number')
  })

  it('forwards inputmode', () => {
    const w = mount(BaseInput, { props: { inputmode: 'decimal' } })
    expect(w.find('input.ochs-input__control').attributes('inputmode')).toBe('decimal')
  })

  it('renders a <textarea> when as=textarea', () => {
    const w = mount(BaseInput, { props: { as: 'textarea', rows: 5 } })
    const textarea = w.find('textarea.ochs-input__control')
    expect(textarea.exists()).toBe(true)
    expect(textarea.attributes('rows')).toBe('5')
    expect(w.find('input').exists()).toBe(false)
  })

  it('emits update:modelValue on input and change on change', async () => {
    const w = mount(BaseInput)
    const input = w.find('input')
    await input.setValue('hello')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['hello'])
    await input.trigger('change')
    expect(w.emitted('change')?.[0]).toEqual(['hello'])
  })

  it('renders label via BaseField and links it to the control', () => {
    const w = mount(BaseInput, { props: { label: 'Name' } })
    const label = w.find('label')
    const input = w.find('input')
    expect(label.text()).toBe('Name')
    expect(label.attributes('for')).toBe(input.attributes('id'))
  })

  it('renders the error message and wires aria-describedby', () => {
    const w = mount(BaseInput, { props: { error: 'Required' } })
    const error = w.find('[role="alert"]')
    expect(error.text()).toBe('Required')
    expect(w.find('input').attributes('aria-describedby')).toBe(error.attributes('id'))
  })

  it('disables the control', () => {
    const w = mount(BaseInput, { props: { disabled: true } })
    expect(w.find('input').attributes('disabled')).toBeDefined()
  })
})
