// decode.ts — the ONE adapter that turns OpenCHS's (rows[] + _k) wire format into objects.
// Lives in the LIBRARY (the black box). The application NEVER decodes `_k` itself, and
// nothing else in the library reads a `_k` array index directly. Bind by field name only.

import type { ApiPayload, KSchema, DecodedField, DecodedResult } from './types'

/**
 * Decode one resource from an API payload.
 *
 * @param resource  the resource key, e.g. "cases" — reads `payload[resource]` (rows) and
 *                  `payload[resource + "_k"]` (schema).
 * @returns the field metadata and the rows as objects keyed by field name.
 *
 * Robust to a missing/empty resource: returns empty `fields`/`records` rather than throwing,
 * and works when the data array is empty but `_k` is present (form generation never needs rows).
 */
export function decode(resource: string, payload: ApiPayload): DecodedResult {
  const schema = (payload[`${resource}_k`] as KSchema | undefined) ?? {}
  const rows = (payload[resource] as string[][] | undefined) ?? []

  const fields: DecodedField[] = Object.entries(schema).map(([key, meta]) => ({
    key,
    index: Number(meta[0]),
    label: meta[3] || key,
    format: meta[4] || '',
  }))

  const records: Record<string, string>[] = rows.map((row) => {
    const obj: Record<string, string> = {}
    for (const f of fields) obj[f.key] = row[f.index]
    return obj
  })

  return { fields, records }
}
