// Smoke test for the playground app.
//
// The playground is dev-only, but it is also the first thing a new dev opens — so it must not
// silently rot when a widget's props change. Mounting it here means a breaking prop rename fails
// CI instead of producing a blank page three weeks later.

import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import App from '../playground/App.vue'
import { installMockApi } from '../playground/mockApi'

describe('playground', () => {
  beforeEach(() => {
    installMockApi()
  })

  it('mounts and renders every catalogue widget', () => {
    const wrapper = mount(App)
    const text = wrapper.text()

    // One assertion per Story panel — the labels are the contract the page promises to show.
    for (const label of [
      'Client name',
      'Narrative',
      'Age',
      'Date of birth',
      'Reported between',
      'Priority',
      'Case status',
      'Services offered',
      'Sex',
      'Case categories (top level)',
      'Category',
      'Location',
      'Area',
    ]) {
      expect(text, `missing story for "${label}"`).toContain(label)
    }
  })

  it('starts with an empty record and no static option lost', () => {
    const wrapper = mount(App)

    // The static options are rendered without any network, so they must be present on first paint.
    expect(wrapper.text()).toContain('Counselling')
    expect(wrapper.text()).toContain('Medium')

    // Nothing selected yet: the serialised record shows the empty initial state.
    expect(wrapper.text()).toContain('"name": ""')
  })
})
