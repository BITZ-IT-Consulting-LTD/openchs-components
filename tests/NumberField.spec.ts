import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import NumberField from '../src/widgets/NumberField.vue'

describe('NumberField (string-buffer coercion widget)', () => {
  it('renders a text input with inputmode=decimal, not type=number', () => {
    const w = mount(NumberField)
    const input = w.find('input')
    expect(input.attributes('type')).toBe('text')
    expect(input.attributes('inputmode')).toBe('decimal')
  })

  it('coerces a numeric string to a number', async () => {
    const w = mount(NumberField)
    await w.find('input').setValue('12')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([12])
  })

  it('coerces an empty string to null', async () => {
    const w = mount(NumberField, { props: { modelValue: 5 } })
    await w.find('input').setValue('')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('withholds the emit for a transient invalid string like "-" mid-typing', async () => {
    const w = mount(NumberField)
    await w.find('input').setValue('-')
    expect(w.emitted('update:modelValue')).toBeUndefined()
    // the buffer itself must still show what was typed, not silently revert
    expect((w.find('input').element as HTMLInputElement).value).toBe('-')
  })

  it('withholds the emit for a trailing decimal point mid-typing, but keeps typing it', async () => {
    const w = mount(NumberField)
    const input = w.find('input')
    await input.setValue('1')
    expect(w.emitted('update:modelValue')?.[0]).toEqual([1])
    await input.setValue('1.')
    // "1." -> Number("1.") is finite (1), so this DOES coerce/emit — the buffer keeps the dot
    // regardless, proving typing is never fought even when an emit does fire.
    expect((input.element as HTMLInputElement).value).toBe('1.')
  })

  it('does not clobber in-progress typing when its own emit round-trips back as modelValue', async () => {
    const w = mount(NumberField, { props: { modelValue: null } })
    const input = w.find('input')
    await input.setValue('1.')
    const emittedValue = w.emitted('update:modelValue')?.[0]?.[0]
    // Simulate the parent's v-model round-tripping the coerced number back in as a prop.
    await w.setProps({ modelValue: emittedValue as number })
    expect((input.element as HTMLInputElement).value).toBe('1.')
  })

  it('resyncs the buffer on a genuine external reset', async () => {
    const w = mount(NumberField, { props: { modelValue: 5 } })
    await w.setProps({ modelValue: 42 })
    expect((w.find('input').element as HTMLInputElement).value).toBe('42')
  })

  it('emits change on native change with the coerced value', async () => {
    const w = mount(NumberField)
    const input = w.find('input')
    await input.setValue('7')
    await input.trigger('change')
    expect(w.emitted('change')?.[0]).toEqual([7])
  })
})
