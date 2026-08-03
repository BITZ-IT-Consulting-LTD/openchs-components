// A fake OpenCHS backend for the playground.
//
// Two jobs. It lets every DATA-mode widget work with no network, no session and no demo server —
// so `npm run dev` works on a laptop on a plane. And it doubles as executable documentation of
// the response envelope the library decodes: rows are FLAT STRING ARRAYS, and the companion
// `<resource>_k` map says which array slot each field lives in.
//
// See `CHS/samples/REAL_API_RESPONSE_REFERENCE.md` for the captured real thing.

import { setClient, type ApiPayload } from '../src'

interface Node {
  id: string
  name: string
  parent: string | null
}

// One flat category table, exactly like the backend's — categories, locations and sex are the
// SAME table with different roots. That sameness is why the app needs no per-list loader
// function: "load categories" and "load locations" are one call with a different parent id.
const CATEGORIES: Node[] = [
  // root 300 — Sex (a flat list of leaves)
  { id: '301', name: 'Female', parent: '300' },
  { id: '302', name: 'Male', parent: '300' },
  { id: '303', name: 'Intersex', parent: '300' },

  // root 100 — Case category (two levels)
  { id: '110', name: 'Abuse', parent: '100' },
  { id: '111', name: 'Physical abuse', parent: '110' },
  { id: '112', name: 'Emotional abuse', parent: '110' },
  { id: '113', name: 'Sexual abuse', parent: '110' },
  { id: '120', name: 'Neglect', parent: '100' },
  { id: '121', name: 'Abandonment', parent: '120' },
  { id: '122', name: 'Lack of basic needs', parent: '120' },
  { id: '130', name: 'Child labour', parent: '100' },
  { id: '131', name: 'Domestic work', parent: '130' },
  { id: '132', name: 'Commercial work', parent: '130' },

  // root 200 — Location (three levels: county → sub-county → ward)
  { id: '210', name: 'Nairobi', parent: '200' },
  { id: '211', name: 'Westlands', parent: '210' },
  { id: '212', name: 'Kasarani', parent: '210' },
  { id: '2111', name: 'Parklands', parent: '211' },
  { id: '2112', name: 'Kangemi', parent: '211' },
  { id: '220', name: 'Kisumu', parent: '200' },
  { id: '221', name: 'Kisumu Central', parent: '220' },
  { id: '222', name: 'Nyando', parent: '220' },
]

function hasChildren(id: string): boolean {
  return CATEGORIES.some((c) => c.parent === id)
}

/** Build a payload in the real wire shape: flat string rows + the `_k` slot map. */
function subcategoriesPayload(parentId: string): ApiPayload {
  const rows = CATEGORIES.filter((c) => c.parent === parentId).map((c) => [
    c.id,
    c.name,
    hasChildren(c.id) ? '1' : '0',
  ])
  return {
    subcategories: rows,
    // field -> [index, key, filterEcho, label, format]
    // `index` is the slot in the row array — this map is the ONLY thing that makes a flat
    // array readable, which is why `decode()` exists and why nothing else in the library
    // touches raw rows.
    subcategories_k: {
      id: ['0', 'id', '', 'ID', ''],
      name: ['1', 'name', '', 'Name', ''],
      has_subcategories: ['2', 'has_subcategories', '', 'Has children', '::yesno:'],
    },
  }
}

// A small list of mock cases for the DataTable playground story.
const MOCK_CASES = [
  ['CHS-2024-001', 'Amina Otieno', 'Physical abuse', 'Open', '2024-03-01'],
  ['CHS-2024-002', 'Brian Kamau', 'Neglect', 'Escalated', '2024-03-04'],
  ['CHS-2024-003', 'Cynthia Wanjiru', 'Child labour', 'Closed', '2024-03-07'],
  ['CHS-2024-004', 'David Ochieng', 'Emotional abuse', 'Open', '2024-03-10'],
]

function casesPayload(): ApiPayload {
  return {
    cases: MOCK_CASES,
    cases_k: {
      ref: ['0', 'ref', '', 'Reference', ''],
      name: ['1', 'name', '', 'Client Name', ''],
      category: ['2', 'category', '', 'Category', ''],
      status: ['3', 'status', '', 'Status', '::case_status:'],
      date: ['4', 'date', '', 'Date Reported', ':d:dmy:'],
    },
  }
}

/** Install the mock as the library's transport. Call once, before mounting. */
export function installMockApi(): void {
  setClient(async (url, params) => {
    // Latency, so loading states are visible instead of theoretical.
    await new Promise((r) => setTimeout(r, 250))

    if (url.includes('subcategories')) {
      return subcategoriesPayload(String(params.id ?? ''))
    }

    if (url.includes('cases')) {
      return casesPayload()
    }

    throw new Error(`[mockApi] no handler for ${url} — add one in playground/mockApi.ts`)
  })
}

/** Root ids the playground's config exposes by name (a deployment would set its own). */
export const ROOTS = {
  SEX_ROOT_ID: '300',
  CASE_CATEGORY_ROOT_ID: '100',
  LOCATION_ROOT_ID: '200',
}
