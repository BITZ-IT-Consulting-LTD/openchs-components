import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Textarea from '../src/widgets/Textarea.vue'

describe('Textarea (thin forward over BaseInput)', () => {
  it('renders a native <textarea>', () => {
    const w = mount(Textarea)
    expect(w.find('textarea').exists()).toBe(true)
    expect(w.find('input').exists()).toBe(false)
  })

  it('forwards rows and modelValue', () => {
    const w = mount(Textarea, { props: { rows: 6, modelValue: 'notes' } })
    const textarea = w.find('textarea')
    expect(textarea.attributes('rows')).toBe('6')
    expect((textarea.element as HTMLTextAreaElement).value).toBe('notes')
  })

  it('emits update:modelValue and change', async () => {
    const w = mount(Textarea)
    const textarea = w.find('textarea')
    await textarea.setValue('hello world')
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['hello world'])
    await textarea.trigger('change')
    expect(w.emitted('change')?.[0]).toEqual(['hello world'])
  })
})
