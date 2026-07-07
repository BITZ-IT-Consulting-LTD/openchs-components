import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import MultiCheck from '../src/widgets/MultiCheck.vue'
import { setClient } from '../src/data/apiClient'
import type { ApiPayload } from '../src/data/types'

// A `subcategories` payload shaped like the real API: rows + `_k`. MultiCheck loads it via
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

describe('MultiCheck (eager-load-on-mount container — the two-tier pattern)', () => {
  it('static mode: forwards `:options` straight through, no fetch', async () => {
    setClient(async () => {
      throw new Error('should not fetch in static mode')
    })
    const w = mount(MultiCheck, { props: { options: [{ value: 'x', label: 'X' }] } })
    await flushPromises()
    expect(w.findAll('input[type="checkbox"]').map((c) => c.element)).toHaveLength(1)
  })

  it('data mode: fetches eagerly on mount, before any interaction', async () => {
    setClient(async () => payloadFor(['Health', 'Education']))
    const w = mount(MultiCheck, { props: { url: '/api/?u=subcategories', rootId: 1 } })

    expect(w.findAll('.ochs-options__option')).toHaveLength(0) // nothing fetched synchronously yet
    await flushPromises()
    expect(w.findAll('.ochs-options__option').map((o) => o.text())).toEqual(['Health', 'Education'])
  })

  it('refetches immediately when rootId changes — no reopen step needed', async () => {
    let current = ['Health', 'Education']
    setClient(async () => payloadFor(current))
    const w = mount(MultiCheck, { props: { url: '/api/?u=a', rootId: 1 } })
    await flushPromises()
    expect(w.findAll('.ochs-options__option').map((o) => o.text())).toEqual(['Health', 'Education'])

    current = ['North', 'South']
    await w.setProps({ rootId: 2 })
    await flushPromises()
    expect(w.findAll('.ochs-options__option').map((o) => o.text())).toEqual(['North', 'South'])
  })

  it('latest-wins: a slow, superseded request cannot clobber a newer result', async () => {
    let resolveSlow: (payload: ApiPayload) => void = () => {}
    let callCount = 0
    setClient(async () => {
      callCount += 1
      if (callCount === 1) {
        // first (slow) call: never resolves until we explicitly do so, after the second call
        return new Promise<ApiPayload>((resolve) => {
          resolveSlow = resolve
        })
      }
      return payloadFor(['Fast'])
    })

    const w = mount(MultiCheck, { props: { url: '/api/?u=a', rootId: 1 } })
    await w.setProps({ rootId: 2 }) // triggers the second (fast) call while the first is in flight
    await flushPromises()
    expect(w.findAll('.ochs-options__option').map((o) => o.text())).toEqual(['Fast'])

    // Now let the slow, superseded first call resolve — it must be dropped, not overwrite 'Fast'.
    resolveSlow(payloadFor(['Slow', 'Stale']))
    await flushPromises()
    expect(w.findAll('.ochs-options__option').map((o) => o.text())).toEqual(['Fast'])
  })

  it('checkbox mode: selecting accumulates the value', async () => {
    setClient(async () => payloadFor(['Health', 'Education']))
    const w = mount(MultiCheck, { props: { url: '/api/?u=a', rootId: 1, modelValue: [] } })
    await flushPromises()
    await w.findAll('input[type="checkbox"]')[0].setValue(true)
    expect(w.emitted('update:modelValue')?.[0]).toEqual([['1']])
  })
})
