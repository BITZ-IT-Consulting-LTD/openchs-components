// Shared UI types for the presentational primitives (kept out of .vue files so they can be
// imported by both the primitive and the widget that wraps it — the two-tier pattern).

/** A ready-to-render select option: value + display label, nothing else. */
export interface SelectOption {
  value: string | number
  label: string
}

/** v-model value for a select: a single value, an array (multiple), or empty. */
export type SelectModel = string | number | (string | number)[] | null
