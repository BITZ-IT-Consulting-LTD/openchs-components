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
})
