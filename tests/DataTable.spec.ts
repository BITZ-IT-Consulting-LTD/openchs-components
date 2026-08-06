import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import DataTable from '../src/widgets/DataTable.vue'
import { setClient } from '../src/data/apiClient'
import type { ApiPayload } from '../src/data/types'

// A `cases` payload in the real wire format: flat string rows + `_k` schema.
// The DataTable loads this via useResource -> apiGet, so swapping with setClient avoids a network.
function casesPayload(rows: string[][]): ApiPayload {
  return {
    cases: rows,
    cases_k: {
      ref: ['0', 'ref', '', 'Reference', ''],
      name: ['1', 'name', '', 'Client Name', ''],
      status: ['2', 'status', '', 'Status', '::case_status:'],
    },
  }
}

describe('DataTable', () => {
  it('derives column headers from _k labels and renders decoded rows', async () => {
    setClient(async () =>
      casesPayload([
        ['CHS-001', 'Alice', 'Open'],
        ['CHS-002', 'Bob', 'Closed'],
      ]),
    )
    const w = mount(DataTable, { props: { url: '/api/?u=cases', resource: 'cases' } })
    await flushPromises()

    expect(w.findAll('.ochs-tbl__th').map((th) => th.text())).toEqual([
      'Reference',
      'Client Name',
      'Status',
    ])
    const rows = w.findAll('.ochs-tbl__row')
    expect(rows).toHaveLength(2)
    expect(rows[0].findAll('.ochs-tbl__td').map((td) => td.text())).toEqual([
      'CHS-001',
      'Alice',
      'Open',
    ])
  })

  it('bare string keys resolve labels from _k — no hand-writing required', async () => {
    setClient(async () => casesPayload([['CHS-001', 'Alice', 'Open']]))
    const w = mount(DataTable, {
      props: {
        url: '/api/?u=cases',
        resource: 'cases',
        columns: ['status', 'ref'],
      },
    })
    await flushPromises()

    const headers = w.findAll('.ochs-tbl__th').map((th) => th.text())
    // Labels come from _k, not from the columns prop — _k is the single source of truth.
    expect(headers).toEqual(['Status', 'Reference'])
    expect(headers).not.toContain('Client Name')
  })

  it('object form overrides label; mix of strings and objects works', async () => {
    setClient(async () => casesPayload([['CHS-001', 'Alice', 'Open']]))
    const w = mount(DataTable, {
      props: {
        url: '/api/?u=cases',
        resource: 'cases',
        columns: ['ref', { key: 'status', label: 'State' }],
      },
    })
    await flushPromises()

    const headers = w.findAll('.ochs-tbl__th').map((th) => th.text())
    expect(headers).toEqual(['Reference', 'State'])
    expect(headers).not.toContain('Client Name')
  })

  it('shows emptyText when the payload has no records', async () => {
    setClient(async () => casesPayload([]))
    const w = mount(DataTable, {
      props: { url: '/api/?u=cases', resource: 'cases', emptyText: 'No cases found' },
    })
    await flushPromises()

    expect(w.find('.ochs-tbl__empty').text()).toBe('No cases found')
    expect(w.findAll('.ochs-tbl__row')).toHaveLength(0)
  })

  it('shows an error message when the fetch fails', async () => {
    setClient(async () => {
      throw new Error('network error')
    })
    const w = mount(DataTable, { props: { url: '/api/?u=cases', resource: 'cases' } })
    await flushPromises()

    expect(w.find('.ochs-datatable__error').exists()).toBe(true)
    expect(w.find('.ochs-tbl__row').exists()).toBe(false)
  })

  it('emits row-click with the decoded record when clickable', async () => {
    setClient(async () =>
      casesPayload([
        ['CHS-001', 'Alice', 'Open'],
        ['CHS-002', 'Bob', 'Closed'],
      ]),
    )
    const w = mount(DataTable, {
      props: { url: '/api/?u=cases', resource: 'cases', clickable: true },
    })
    await flushPromises()

    await w.findAll('.ochs-tbl__row')[1].trigger('click')

    expect(w.emitted('row-click')).toHaveLength(1)
    expect(w.emitted('row-click')![0]).toEqual([{ ref: 'CHS-002', name: 'Bob', status: 'Closed' }, 1])
  })
})
