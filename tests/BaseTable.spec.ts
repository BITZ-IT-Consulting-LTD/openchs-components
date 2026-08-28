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

  it('shows a loading cell inside the table — header stays visible, body swapped', () => {
    const w = mount(BaseTable, { props: { columns: COLUMNS, rows: [], loading: true } })
    // Table stays in the DOM so the header does not jump
    expect(w.find('.ochs-tbl__table').exists()).toBe(true)
    expect(w.findAll('.ochs-tbl__th').map((th) => th.text())).toEqual(['Reference', 'Client Name'])
    // Loading indicator is inside the tbody, not a sibling overlay
    expect(w.find('.ochs-tbl__loading').exists()).toBe(true)
    // No data rows or empty cell while loading
    expect(w.find('.ochs-tbl__row').exists()).toBe(false)
    expect(w.find('.ochs-tbl__empty').exists()).toBe(false)
  })

  it('hides loading and shows empty cell once loading turns false with no rows', () => {
    const w = mount(BaseTable, { props: { columns: COLUMNS, rows: [], loading: false } })
    expect(w.find('.ochs-tbl__loading').exists()).toBe(false)
    expect(w.find('.ochs-tbl__table').exists()).toBe(true)
    expect(w.find('.ochs-tbl__empty').exists()).toBe(true)
  })

  it('th elements carry scope="col" for screen-reader correctness', () => {
    const w = mount(BaseTable, { props: { columns: COLUMNS, rows: ROWS } })
    w.findAll('.ochs-tbl__th').forEach((th) => {
      expect(th.attributes('scope')).toBe('col')
    })
  })
})
