import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TextField from '../src/widgets/TextField.vue'

describe('TextField (thin forward over BaseInput)', () => {
  it('renders a native <input type="text">', () => {
    const w = mount(TextField)
    const input = w.find('input')
    expect(input.exists()).toBe(true)
    expect(input.attributes('type')).toBe('text')
  })

  it('renders the label and forwards modelValue', () => {
    const w = mount(TextField, { props: { label: 'Name', modelValue: 'Jane' } })
    expect(w.find('label').text()).toBe('Name')
    expect((w.find('input').element as HTMLInputElement).value).toBe('Jane')
  })

  it('emits update:modelValue and change', async () => {
    const w = mount(TextField)
    const input = w.find('input')
    await input.setValue('hi')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['hi'])
    await input.trigger('change')
    expect(w.emitted('change')?.[0]).toEqual(['hi'])
  })

  it('renders the error message', () => {
    const w = mount(TextField, { props: { error: 'Required' } })
    expect(w.find('[role="alert"]').text()).toBe('Required')
  })
})
