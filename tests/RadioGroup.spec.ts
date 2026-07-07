import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import RadioGroup from '../src/widgets/RadioGroup.vue'
import type { SelectOption } from '../src/primitives/types'

const options: SelectOption[] = [
  { value: 'm', label: 'Male' },
  { value: 'f', label: 'Female' },
]

describe('RadioGroup (static-only wrap of BaseOptions)', () => {
  it('renders one radio per option', () => {
    const w = mount(RadioGroup, { props: { options } })
    expect(w.findAll('input[type="radio"]')).toHaveLength(2)
  })

  it('selecting an option replaces the value (not accumulate)', async () => {
    const w = mount(RadioGroup, { props: { options } })
    await w.findAll('input[type="radio"]')[1].setValue(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual(['f'])

    await w.findAll('input[type="radio"]')[0].setValue(true)
    expect(w.emitted('update:modelValue')?.[1]).toEqual(['m'])
  })

  it('renders the label and error', () => {
    const w = mount(RadioGroup, { props: { options, label: 'Sex', error: 'Required' } })
    expect(w.find('legend').text()).toContain('Sex')
    expect(w.find('[role="alert"]').text()).toBe('Required')
  })
})
