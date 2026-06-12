import { describe, it, expect } from 'vitest'
import { decode } from '../src/data/decode'
import type { ApiPayload } from '../src/data/types'

// Real-shaped fixture from the live API (see CHS/samples/REAL_API_RESPONSE_REFERENCE.md):
// rows are flat string arrays; `<r>_k` is { field: [index, key, filterEcho, label, format] }.
const payload: ApiPayload = {
  cases: [
    ['361957', '1635684548', 'NEW', '1'],
    ['361958', '1635684600', 'CLOSED', '0'],
  ],
  cases_k: {
    id: ['0', 'id', '0', 'CASE ID', ''],
    created_on: ['1', 'created_on', '', 'Created On', ':d:dmyhnr:0: '],
    case_status: ['2', 'case_status', '', 'Status', '::case_status:0:1'],
    gbv_related: ['3', 'gbv_related', '', 'GBV Related', '::yesno:0:2'],
  },
  cases_ctx: [['0', '10', '1', '2', '805', '', '']],
}

describe('decode', () => {
  it('binds row values by field name using the _k index', () => {
    const { records } = decode('cases', payload)
    expect(records).toHaveLength(2)
    expect(records[0]).toEqual({
      id: '361957',
      created_on: '1635684548',
      case_status: 'NEW',
      gbv_related: '1',
    })
    expect(records[1].case_status).toBe('CLOSED')
  })

  it('surfaces field metadata: label and format-derived type hint', () => {
    const { fields } = decode('cases', payload)
    const byKey = Object.fromEntries(fields.map((f) => [f.key, f]))
    expect(byKey.created_on.label).toBe('Created On')
    expect(byKey.created_on.format).toBe(':d:dmyhnr:0: ')
    expect(byKey.gbv_related.format).toBe('::yesno:0:2')
    // label falls back to the key when blank
    expect(byKey.id.label).toBe('CASE ID')
  })

  it('reads values by the DECLARED index, not the schema enumeration order', () => {
    // The schema lists `status` FIRST but declares it at row index 2, and `id`/`name` out of order.
    // A positional (loop-order) bug would map status->row[0]; correct index-binding maps it to row[2].
    const permuted: ApiPayload = {
      widgets: [['W1', 'Alpha', 'OPEN']], // row layout: [0]=id, [1]=name, [2]=status
      widgets_k: {
        status: ['2', 'status', '', 'Status', ''],
        id: ['0', 'id', '', 'ID', ''],
        name: ['1', 'name', '', 'Name', ''],
      },
    }
    const { records } = decode('widgets', permuted)
    expect(records[0]).toEqual({ status: 'OPEN', id: 'W1', name: 'Alpha' })
  })

  it('returns the schema even when there are no rows (form generation needs no data)', () => {
    const empty: ApiPayload = { cases: [], cases_k: payload.cases_k }
    const { fields, records } = decode('cases', empty)
    expect(records).toHaveLength(0)
    expect(fields).toHaveLength(4)
  })

  it('is robust to a missing resource', () => {
    const { fields, records } = decode('nope', payload)
    expect(fields).toEqual([])
    expect(records).toEqual([])
  })
})
