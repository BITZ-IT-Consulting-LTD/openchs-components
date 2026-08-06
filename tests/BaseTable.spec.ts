import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseTable from '../src/primitives/BaseTable.vue'

const COLUMNS = [
  { key: 'ref', label: 'Reference' },
  { key: 'name', label: 'Client Name' },
]

const ROWS = [
  { ref: 'CHS-001', name: 'Alice' },
  { ref: 'CHS-002', name: 'Bob' },
]

describe('BaseTable', () => {
  it('renders column headers from the columns prop', () => {
    const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS } })
    expect(w.findAll('.ochs-tbl__th').map((th) => th.text())).toEqual(['Reference', 'Client Name'])
  })

  it('renders one row per record with correct cell values', () => {
    const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS } })
    const rows = w.findAll('.ochs-tbl__row')
    expect(rows).toHaveLength(2)
    expect(rows[0].findAll('.ochs-tbl__td').map((td) => td.text())).toEqual(['CHS-001', 'Alice'])
    expect(rows[1].findAll('.ochs-tbl__td').map((td) => td.text())).toEqual(['CHS-002', 'Bob'])
  })

  it('shows the default emptyText when rows is empty', () => {
    const w = mount(BaseTable, { props: { columns: COLUMNS, rows: [] } })
    expect(w.find('.ochs-tbl__empty').text()).toBe('No data')
    expect(w.findAll('.ochs-tbl__row')).toHaveLength(0)
  })

  it('shows a custom emptyText', () => {
    const w = mount(BaseTable, {
      props: { columns: COLUMNS, rows: [], emptyText: 'Nothing yet' },
    })
    expect(w.find('.ochs-tbl__empty').text()).toBe('Nothing yet')
  })

  it('shows the loading overlay and hides the table', () => {
    const w = mount(BaseTable, { props: { columns: COLUMNS, rows: [], loading: true } })
    expect(w.find('.ochs-tbl__loading').exists()).toBe(true)
    expect(w.find('.ochs-tbl__table').exists()).toBe(false)
  })

  it('renders an empty table (no rows, no empty cell) when loading turns false', () => {
    const w = mount(BaseTable, { props: { columns: COLUMNS, rows: [], loading: false } })
    expect(w.find('.ochs-tbl__loading').exists()).toBe(false)
    expect(w.find('.ochs-tbl__table').exists()).toBe(true)
  })

  // --- row-click -----------------------------------------------------------

  describe('row-click', () => {
    it('emits row-click with row and index when clickable row is clicked', async () => {
      const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS, clickable: true } })
      await w.findAll('.ochs-tbl__row')[1].trigger('click')
      expect(w.emitted('row-click')).toHaveLength(1)
      expect(w.emitted('row-click')![0]).toEqual([{ ref: 'CHS-002', name: 'Bob' }, 1])
    })

    it('does not emit row-click when clickable is false (default)', async () => {
      const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS } })
      await w.find('.ochs-tbl__row').trigger('click')
      expect(w.emitted('row-click')).toBeFalsy()
    })

    it('emits row-click on Enter keydown when clickable', async () => {
      const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS, clickable: true } })
      await w.find('.ochs-tbl__row').trigger('keydown', { key: 'Enter' })
      expect(w.emitted('row-click')).toHaveLength(1)
      expect(w.emitted('row-click')![0]).toEqual([ROWS[0], 0])
    })

    it('emits row-click on Space keydown when clickable', async () => {
      const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS, clickable: true } })
      await w.find('.ochs-tbl__row').trigger('keydown', { key: ' ' })
      expect(w.emitted('row-click')).toHaveLength(1)
    })

    it('adds tabindex="0" to rows when clickable', () => {
      const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS, clickable: true } })
      w.findAll('.ochs-tbl__row').forEach((tr) => {
        expect(tr.attributes('tabindex')).toBe('0')
      })
    })

    it('does not add tabindex to rows when clickable is false', () => {
      const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS } })
      w.findAll('.ochs-tbl__row').forEach((tr) => {
        expect(tr.attributes('tabindex')).toBeUndefined()
      })
    })
  })

  // --- actions slot --------------------------------------------------------

  describe('actions slot', () => {
    it('renders actions slot content per row', () => {
      const w = mount(BaseTable, {
        props: { columns: COLUMNS, rows: ROWS, clickable: true },
        slots: { actions: '<button class="edit-btn">Edit</button>' },
      })
      expect(w.findAll('.edit-btn')).toHaveLength(2)
      // Extra header cell added when actions slot is provided
      expect(w.findAll('.ochs-tbl__th')).toHaveLength(3)
    })

    it('clicking inside actions cell does not emit row-click', async () => {
      const w = mount(BaseTable, {
        props: { columns: COLUMNS, rows: ROWS, clickable: true },
        slots: { actions: '<button class="edit-btn">Edit</button>' },
      })
      await w.find('.edit-btn').trigger('click')
      expect(w.emitted('row-click')).toBeFalsy()
    })

    it('actions slot receives row and index as scope', () => {
      const w = mount(BaseTable, {
        props: { columns: COLUMNS, rows: ROWS },
        slots: { actions: ({ row, index }: { row: Record<string, string>; index: number }) => `${index}:${row.ref}` },
      })
      const cells = w.findAll('.ochs-tbl__actions')
      expect(cells[0].text()).toBe('0:CHS-001')
      expect(cells[1].text()).toBe('1:CHS-002')
    })
  })
})
