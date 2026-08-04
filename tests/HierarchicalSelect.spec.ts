import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import HierarchicalSelect from '../src/widgets/HierarchicalSelect.vue'
import { setClient } from '../src/data/apiClient'
import type { ApiPayload } from '../src/data/types'

// Build a `subcategories` payload matching the real OpenCHS wire format (rows + _k).
// HierarchicalSelect loads data through fetchCategoryOptions -> apiGet, so swapping the
// transport with setClient is the only mock needed — no network, no module mocking.
type Item = { label: string; hasChildren?: boolean }

function payloadFor(items: Item[]): ApiPayload {
  return {
    subcategories: items.map((item, i) => [
      String(i + 1),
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

    it('clicking a leaf node emits update:modelValue + change and closes the menu', async () => {
      setClient(async () => payloadFor([{ label: 'Cat', hasChildren: false }]))
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      await w.find('.ochs-hsel__option').trigger('click')
      await flushPromises()

      expect(w.find('.ochs-hsel__menu').exists()).toBe(false)
      expect(w.emitted('update:modelValue')).toBeTruthy()
      expect(w.emitted('update:modelValue')![0]).toEqual(['1']) // id of first row
      expect(w.emitted('change')).toBeTruthy()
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
    it('changing url while menu is open resets state and re-fetches immediately', async () => {
      let labels = ['Africa']
      setClient(async () => payloadFor(labels.map((l) => ({ label: l }))))
      const w = mount(HierarchicalSelect, { props: { url: URL } })

      await w.find('.ochs-hsel__control').trigger('click')
      await flushPromises()
      expect(optionLabels(w)).toEqual(['Africa'])

      labels = ['Europe']
      await w.setProps({ url: '/api/?u=locations' })
      await flushPromises()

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

  // --- modelValue sync (issue #47) -----------------------------------------

  describe('modelValue sync', () => {
    it('shows modelLabel on mount — not the placeholder', () => {
      setClient(async () => payloadFor([]))
      const w = mount(HierarchicalSelect, {
        props: { url: URL, modelValue: '111', modelLabel: 'Physical abuse' },
      })

      expect(w.find('.ochs-hsel__value').text()).toBe('Physical abuse')
      expect(w.find('.ochs-hsel__value--placeholder').exists()).toBe(false)
    })

    it('falls back to the raw id when modelLabel is omitted', () => {
      setClient(async () => payloadFor([]))
      const w = mount(HierarchicalSelect, { props: { url: URL, modelValue: '111' } })

      expect(w.find('.ochs-hsel__value').text()).toBe('111')
      expect(w.find('.ochs-hsel__value--placeholder').exists()).toBe(false)
    })

    it('updates the displayed label when modelValue changes externally', async () => {
      setClient(async () => payloadFor([]))
      const w = mount(HierarchicalSelect, {
        props: { url: URL, modelValue: '111', modelLabel: 'Physical abuse' },
      })

      await w.setProps({ modelValue: '222', modelLabel: 'Neglect' })

      expect(w.find('.ochs-hsel__value').text()).toBe('Neglect')
    })

    it('returns to placeholder when modelValue is cleared to null externally', async () => {
      setClient(async () => payloadFor([]))
      const w = mount(HierarchicalSelect, {
        props: { url: URL, modelValue: '111', modelLabel: 'Physical abuse' },
      })

      await w.setProps({ modelValue: null })

      expect(w.find('.ochs-hsel__value--placeholder').exists()).toBe(true)
      expect(w.find('.ochs-hsel__value').text()).toBe('Select…')
    })
  })
})
