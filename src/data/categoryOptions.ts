// categoryOptions.ts — fetch + map the children of a category node into {value,label,hasChildren}.
// Used by BOTH Dropdown (one level) and HierarchicalSelect (drill-down). Lives in the LIBRARY.
//
// This is the whole reason the application needs no loader function: "loading categories" and
// "loading locations" are the SAME call with a different parent id (Kimani, 2026-06-09).
//
// `id`, `name`, `has_subcategories` are the OpenCHS category convention; the endpoint returns the
// children of the given parent. The query-param / child-flag names are the backend's to confirm
// (isolated here so that's the only place to change — see CHS open item).

import { apiGet } from './apiClient'
import { decode } from './decode'
import type { Option } from './types'

export async function fetchCategoryOptions(
  url: string,
  parentId: string | number | null,
): Promise<Option[]> {
  const payload = await apiGet(url, parentId == null ? {} : { id: parentId })
  const { records } = decode('subcategories', payload)
  return records.map((r) => ({
    value: r.id,
    label: r.name,
    // '1' => has children, '0' => leaf, absent => unknown (HierarchicalSelect probes).
    hasChildren:
      r.has_subcategories === '1' ? true : r.has_subcategories === '0' ? false : undefined,
  }))
}
