// Shared UI types for the presentational primitives (kept out of .vue files so they can be
// imported by both the primitive and the widget that wraps it — the two-tier pattern).

/** A ready-to-render select option: value + display label, nothing else. */
export interface SelectOption {
  value: string | number
  label: string
}

/** v-model value for a select: a single value, an array (multiple), or empty. */
export type SelectModel = string | number | (string | number)[] | null

/** Layout direction for a group of options (BaseOptions / RadioGroup / MultiCheck). */
export type OptionsDirection = 'vertical' | 'horizontal'

/** Native input granularity for BaseDate — deliberately its own vocabulary, not the backend's
 *  `_k` format tokens (`dmy`/`my`/`dmyh`/…). Mapping those onto this is the form-engine's
 *  Phase-3 job (decision #14) — this primitive shouldn't pre-bake that coupling. */
export type DateFormat = 'date' | 'month' | 'datetime'

/** A single column definition for BaseTable: the field key to read from a row + the display label. */
export interface TableColumn {
  key: string
  label: string
}
