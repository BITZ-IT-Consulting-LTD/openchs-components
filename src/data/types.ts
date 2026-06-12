// The OpenCHS API wire-format types. This is the contract the library decodes
// so the application never touches `_k` indices. Captured from the live API
// (see CHS/samples/REAL_API_RESPONSE_REFERENCE.md).

/**
 * A runtime `_k` schema entry: `[index, key, filterEcho, label, format]`.
 * - index: position of this field in the flat data row
 * - key: field name (same as the object key)
 * - filterEcho: echo of the filter applied to this field on the current GET (slot 2; NOT a flag)
 * - label: human-readable caption
 * - format: type/render directive (dates `:d:dmy:`, boolean `::yesno:`, enums `::role:`…)
 */
export type KMeta = [string, string, string, string, string]

/** `<resource>_k`: field name -> KMeta. */
export type KSchema = Record<string, KMeta>

/** A full API response envelope: `<r>` rows + `<r>_k` + `<r>_ctx` + `<r>_no_data`. */
export type ApiPayload = Record<string, unknown>

/** A decoded field description (label + format-derived type hint live here). */
export interface DecodedField {
  key: string
  index: number
  label: string
  format: string
}

/** Result of decoding one resource: its field metadata plus row objects keyed by field name. */
export interface DecodedResult {
  fields: DecodedField[]
  records: Record<string, string>[]
}

/** A category/tree option. `hasChildren` is `undefined` when the backend didn't say (probe to find out). */
export interface Option {
  value: string
  label: string
  hasChildren?: boolean
}
