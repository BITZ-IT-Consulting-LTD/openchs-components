import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import Dropdown from '../src/widgets/Dropdown.vue'
import { setClient } from '../src/data/apiClient'
import type { ApiPayload } from '../src/data/types'

// A `subcategories` payload shaped like the real API: rows + `_k`. The Dropdown loads it via
// fetchCategoryOptions -> apiGet, so swapping the transport with setClient avoids a network.
function payloadFor(labels: string[]): ApiPayload {
  return {
    subcategories: labels.map((l, i) => [String(i + 1), l, '0']),
    subcategories_k: {
      id: ['0', 'id', '', 'ID', ''],
      name: ['1', 'name', '', 'Name', ''],
      has_subcategories: ['2', 'has_subcategories', '', 'Has', ''],
    },
  }
}

describe('Dropdown (url-aware container — the two-tier pattern)', () => {
  it('lazy-loads options from `url` on first open (not before)', async () => {
    setClient(async () => payloadFor(['Male', 'Female']))
    const w = mount(Dropdown, { props: { url: '/api/?u=subcategories', rootId: 1 } })

    expect(w.findAll('.ochs-select__option')).toHaveLength(0) // nothing fetched yet
    await w.find('.ochs-select__control').trigger('click')
    await flushPromises()

    expect(w.findAll('.ochs-select__option').map((o) => o.text())).toEqual(['Male', 'Female'])
  })

  it('reloads when rootId changes — no stale options from the previous root', async () => {
    let current = ['Male', 'Female']
    setClient(async () => payloadFor(current))
    const w = mount(Dropdown, { props: { url: '/api/?u=a', rootId: 1 } })

    await w.find('.ochs-select__control').trigger('click')
    await flushPromises()
    expect(w.findAll('.ochs-select__option').map((o) => o.text())).toEqual(['Male', 'Female'])

    await w.find('.ochs-select__control').trigger('click') // close
    current = ['North', 'South']
    await w.setProps({ rootId: 2 }) // re-point at a different root
    await w.find('.ochs-select__control').trigger('click') // reopen
    await flushPromises()

    expect(w.findAll('.ochs-select__option').map((o) => o.text())).toEqual(['North', 'South'])
  })

  it('static mode: forwards `:options` straight through, no fetch', async () => {
    setClient(async () => {
      throw new Error('should not fetch in static mode')
    })
    const w = mount(Dropdown, { props: { options: [{ value: 'x', label: 'X' }] } })
    await w.find('.ochs-select__control').trigger('click')
    await flushPromises()
    expect(w.findAll('.ochs-select__option').map((o) => o.text())).toEqual(['X'])
  })
})
