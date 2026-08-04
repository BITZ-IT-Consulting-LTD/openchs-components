import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import HierarchicalSelect from '../src/widgets/HierarchicalSelect.vue'
import { setClient } from '../src/data/apiClient'
import type { ApiPayload } from '../src/data/types'

// Build a `subcategories` payload matching the real OpenCHS wire format (rows + _k).
// HierarchicalSelect loads data through fetchCategoryOptions -> apiGet, so swapping the
// transport with setClient is the only mock needed — no network, no module mocking.
type Item = { label: string; hasChildren?: boolean; id?: string }

function payloadFor(items: Item[]): ApiPayload {
  return {
    subcategories: items.map((item, i) => [
      item.id ?? String(i + 1),
      item.label,
      item.hasChildren === true ? '1' : '0',
    ]),
    subcategories_k: {
      id: ['0', 'id', '', 'ID', ''],
      name: ['1', 'name', '', 'Name', ''],
      has_subcategories: ['2', 'has_subcategories', '', 'Has', ''],
    },
  }
}

// A payload that deliberately omits `has_subcategories` from the schema, simulating a backend
// that does not return the child flag. This drives the `hasChildren === undefined` probe branch
// in onClick — the path the component takes when it cannot tell from the schema alone.
function payloadWithoutChildFlag(items: Omit<Item, 'hasChildren'>[]): ApiPayload {
  return {
    subcategories: items.map((item, i) => [item.id ?? String(i + 1), item.label]),
    subcategories_k: {
      id: ['0', 'id', '', 'ID', ''],
      name: ['1', 'name', '', 'Name', ''],
    },
  }
}

const URL = '/api/?u=subcategories'

/** Labels of all currently visible option nodes. */
function optionLabels(w: ReturnType<typeof mount>): string[] {
  return w.findAll('.ochs-hsel__option').map((o) => o.find('.ochs-hsel__optlabel').text())
}

describe('HierarchicalSelect', () => {
  it('renders in closed state — menu is absent before the first click', () => {
    setClient(async () => payloadFor([]))
    const w = mount(HierarchicalSelect, { props: { url: URL } })
    expect(w.find('.ochs-hsel__menu').exists()).toBe(false)
  })

  it('opens and loads root-level options on first click', async () => {
    setClient(async () => payloadFor([{ label: 'Animals' }, { label: 'Plants' }]))
    const w = mount(HierarchicalSelect, { props: { url: URL } })

    await w.find('.ochs-hsel__control').trigger('click')
    await flushPromises()

    expect(optionLabels(w)).toEqual(['Animals', 'Plants'])
  })

  it('does NOT re-fetch root on subsequent opens (loadedRoot guard)', async () => {
    const client = vi.fn(async () => payloadFor([{ label: 'A' }]))
    setClient(client)
    const w = mount(HierarchicalSelect, { props: { url: URL } })

    await w.find('.ochs-hsel__control').trigger('click')
    await flushPromises()
    await w.find('.ochs-hsel__control').trigger('click') // close
    await w.find('.ochs-hsel__control').trigger('click') // reopen
    await flushPromises()

    expect(client).toHaveBeenCalledTimes(1)
  })

  // --- empty-root ----------------------------------------------------------

  describe('empty-root', () => {
    it('shows emptyText when the root fetch returns no items', async () => {
      setClient(async () => payloadFor([]))
      const w = mount(HierarchicalSelect, { props: { url: URL, emptyText: 'Nothing here' } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()

      expect(w.find('.ochs-hsel__empty').text()).toBe('Nothing here')
    })

    it('uses the default emptyText when the prop is omitted', async () => {
      setClient(async () => payloadFor([]))
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()

      expect(w.find('.ochs-hsel__empty').text()).toBe('No options')
    })
  })

  // --- drill-down ----------------------------------------------------------

  describe('drill-down', () => {
    it('clicking a branch node fetches its children and appends a breadcrumb', async () => {
      setClient(async (_url, params) => {
        if (!params.id) return payloadFor([{ label: 'Mammals', hasChildren: true }])
        return payloadFor([{ label: 'Dog' }, { label: 'Cat' }])
      })
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      await w.find('.ochs-hsel__option').trigger('click') // drill into Mammals
      await flushPromises()

      expect(optionLabels(w)).toEqual(['Dog', 'Cat'])
      expect(w.find('.ochs-hsel__crumbs').text()).toContain('Mammals')
    })

    it('back button re-fetches the parent level and removes the crumb', async () => {
      setClient(async (_url, params) => {
        if (!params.id) return payloadFor([{ label: 'Mammals', hasChildren: true }])
        return payloadFor([{ label: 'Dog' }, { label: 'Cat' }])
      })
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      await w.find('.ochs-hsel__option').trigger('click') // drill into Mammals
      await flushPromises()

      await w.find('.ochs-hsel__back').trigger('click')
      await flushPromises()

      expect(optionLabels(w)).toEqual(['Mammals'])
      expect(w.find('.ochs-hsel__back').exists()).toBe(false)
    })

    it('clicking the root crumb reloads the root level', async () => {
      setClient(async (_url, params) => {
        if (!params.id) return payloadFor([{ label: 'Mammals', hasChildren: true }])
        return payloadFor([{ label: 'Dog' }])
      })
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      await w.find('.ochs-hsel__option').trigger('click') // drill into Mammals
      await flushPromises()

      await w.find('.ochs-hsel__crumb').trigger('click') // root crumb is always first
      await flushPromises()

      expect(optionLabels(w)).toEqual(['Mammals'])
      expect(w.find('.ochs-hsel__back').exists()).toBe(false)
    })

    it('clicking a leaf node emits update:modelValue + change with full path payload', async () => {
      setClient(async (_url, params) => {
        if (!params.id) return payloadFor([{ id: '10', label: 'Mammals', hasChildren: true }])
        return payloadFor([{ id: '20', label: 'Cat', hasChildren: false }])
      })
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      await w.find('.ochs-hsel__option').trigger('click') // drill into Mammals
      await flushPromises()
      await w.find('.ochs-hsel__option').trigger('click') // select Cat
      await flushPromises()

      expect(w.find('.ochs-hsel__menu').exists()).toBe(false)
      expect(w.emitted('update:modelValue')![0]).toEqual(['20'])

      // change event: (value, selected node, full path including the leaf)
      const [value, selectedNode, path] = w.emitted('change')![0] as [
        string,
        { value: string; label: string },
        { value: string; label: string }[],
      ]
      expect(value).toBe('20')
      expect(selectedNode).toEqual({ value: '20', label: 'Cat' })
      // path includes the branch that was drilled AND the leaf
      expect(path).toEqual([
        { value: '10', label: 'Mammals' },
        { value: '20', label: 'Cat' },
      ])
    })

    it('selectBranches: "select" button picks a branch node without drilling', async () => {
      setClient(async () => payloadFor([{ label: 'Mammals', hasChildren: true }]))
      const w = mount(HierarchicalSelect, { props: { url: URL, selectBranches: true } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      await w.find('.ochs-hsel__pick').trigger('click')
      await flushPromises()

      expect(w.emitted('update:modelValue')![0]).toEqual(['1'])
      expect(w.find('.ochs-hsel__menu').exists()).toBe(false)
    })
  })

  // --- prop-change refetch -------------------------------------------------

  describe('prop-change refetch', () => {
    it('changing url while menu is open re-fetches from the new url (not the stale one)', async () => {
      let capturedUrl = ''
      setClient(async (url) => {
        capturedUrl = url
        if (url === '/api/?u=locations') return payloadFor([{ label: 'Europe' }])
        return payloadFor([{ label: 'Africa' }])
      })
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      expect(capturedUrl).toBe(URL)
      expect(optionLabels(w)).toEqual(['Africa'])

      await w.setProps({ url: '/api/?u=locations' })
      await flushPromises()

      // The key assertion: the component requested the NEW url, not the old one.
      expect(capturedUrl).toBe('/api/?u=locations')
      expect(optionLabels(w)).toEqual(['Europe'])
    })

    it('changing rootId while menu is open resets state and re-fetches immediately', async () => {
      setClient(async (_url, params) => {
        if (!params.id || params.id === 1) return payloadFor([{ label: 'Root A' }])
        return payloadFor([{ label: 'Root B' }])
      })
      const w = mount(HierarchicalSelect, { props: { url: URL, rootId: 1 } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      expect(optionLabels(w)).toEqual(['Root A'])

      await w.setProps({ rootId: 2 })
      await flushPromises()

      expect(optionLabels(w)).toEqual(['Root B'])
    })

    it('changing url while menu is closed resets loadedRoot but does not fetch until next open', async () => {
      const client = vi.fn(async () => payloadFor([{ label: 'X' }]))
      setClient(client)
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      expect(client).toHaveBeenCalledTimes(1)

      await w.find('.ochs-hsel__control').trigger('click') // close
      await w.setProps({ url: '/api/?u=other' })
      await flushPromises()
      expect(client).toHaveBeenCalledTimes(1) // no fetch while closed

      await w.find('.ochs-hsel__control').trigger('click') // reopen
      await flushPromises()
      expect(client).toHaveBeenCalledTimes(2) // now fetches
    })
  })

  // --- other behaviours ----------------------------------------------------

  it('clear button emits null and restores the placeholder', async () => {
    setClient(async () => payloadFor([{ label: 'Cat', hasChildren: false }]))
    const w = mount(HierarchicalSelect, { props: { url: URL, clearable: true } })

    await w.find('.ochs-hsel__control').trigger('click')
    await flushPromises()
    await w.find('.ochs-hsel__option').trigger('click') // select Cat
    await flushPromises()

    await w.find('.ochs-hsel__clear').trigger('click')

    expect(w.emitted('update:modelValue')!.at(-1)).toEqual([null])
    expect(w.find('.ochs-hsel__value--placeholder').exists()).toBe(true)
  })

  it('disabled: clicking the control does not open the menu', async () => {
    setClient(async () => payloadFor([{ label: 'A' }]))
    const w = mount(HierarchicalSelect, { props: { url: URL, disabled: true } })

    await w.find('.ochs-hsel__control').trigger('click')
    await flushPromises()

    expect(w.find('.ochs-hsel__menu').exists()).toBe(false)
  })

  // --- hasChildren === undefined probe branch (issue #48) ------------------

  describe('hasChildren probe (schema omits child flag)', () => {
    it('probe finds children → drills into that node', async () => {
      // Transport omits has_subcategories; component must probe by fetching children.
      setClient(async (_url, params) => {
        if (!params.id) return payloadWithoutChildFlag([{ id: '10', label: 'Mammals' }])
        return payloadWithoutChildFlag([
          { id: '20', label: 'Dog' },
          { id: '21', label: 'Cat' },
        ])
      })
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      await w.find('.ochs-hsel__option').trigger('click') // click Mammals — hasChildren undefined
      await flushPromises()

      // Component probed: found kids → drilled
      expect(optionLabels(w)).toEqual(['Dog', 'Cat'])
      expect(w.find('.ochs-hsel__crumbs').text()).toContain('Mammals')
    })

    it('probe finds no children → treats node as leaf and selects it', async () => {
      // Both root and probe return empty children for the node.
      setClient(async (_url, params) => {
        if (!params.id) return payloadWithoutChildFlag([{ id: '10', label: 'Leaf' }])
        return payloadWithoutChildFlag([]) // probe returns nothing → treat as leaf
      })
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      await w.find('.ochs-hsel__option').trigger('click') // click Leaf — hasChildren undefined
      await flushPromises()

      // Component probed: found nothing → selected as leaf, menu closed
      expect(w.find('.ochs-hsel__menu').exists()).toBe(false)
      expect(w.emitted('update:modelValue')![0]).toEqual(['10'])
    })
  })

  // --- goToLevel: intermediate crumb navigation (issue #48) ----------------

  it('goToLevel: clicking an intermediate crumb truncates the path and loads that level', async () => {
    setClient(async (_url, params) => {
      if (!params.id) return payloadFor([{ id: '10', label: 'Continents', hasChildren: true }])
      if (params.id === '10') return payloadFor([{ id: '20', label: 'Africa', hasChildren: true }])
      return payloadFor([
        { id: '30', label: 'Kenya' },
        { id: '31', label: 'Uganda' },
      ])
    })
    const w = mount(HierarchicalSelect, { props: { url: URL } })

    await w.find('.ochs-hsel__control').trigger('click')
    await flushPromises()
    await w.find('.ochs-hsel__option').trigger('click') // drill into Continents
    await flushPromises()
    await w.find('.ochs-hsel__option').trigger('click') // drill into Africa
    await flushPromises()

    // At Kenya/Uganda level — path is [Continents, Africa]
    expect(optionLabels(w)).toEqual(['Kenya', 'Uganda'])

    // Click the 'Continents' crumb (first path crumb, index 0 → goToLevel(0))
    const pathCrumbs = w.findAll('.ochs-hsel__crumb')
    // crumbs[0] = root label ('All'), crumbs[1] = Continents, crumbs[2] = Africa
    await pathCrumbs[1].trigger('click')
    await flushPromises()

    // path truncated to [Continents], level reloaded to its children
    expect(optionLabels(w)).toEqual(['Africa'])
    // Back button still visible (path not empty), Africa crumb gone
    expect(w.find('.ochs-hsel__back').exists()).toBe(true)
    const crumbText = w.find('.ochs-hsel__crumbs').text()
    expect(crumbText).toContain('Continents')
    expect(crumbText).not.toContain('Africa')
  })

  // --- error path (issue #48) ----------------------------------------------

  it('a failing fetch shows emptyText and leaves the menu open and usable', async () => {
    setClient(async () => {
      throw new Error('network error')
    })
    const w = mount(HierarchicalSelect, { props: { url: URL, emptyText: 'Load failed' } })

    await w.find('.ochs-hsel__control').trigger('click')
    await flushPromises()

    // level is [] after the catch → emptyText shown
    expect(w.find('.ochs-hsel__empty').text()).toBe('Load failed')
    // Menu stays open — user can retry by closing and reopening
    expect(w.find('.ochs-hsel__menu').exists()).toBe(true)
  })
})
