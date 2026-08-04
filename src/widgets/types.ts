// Widget prop contracts (L3). Per decision #14, a widget's typed props ARE its parameter
// contract — the dynamic-form-engine (Phase 3) maps a schema's field onto exactly these.

import type {
  SelectOption,
  SelectModel,
  OptionsDirection,
  DateFormat,
  TableColumn,
} from '../primitives/types'

export interface DropdownProps {
  modelValue?: SelectModel
  /** STATIC mode: options passed directly (pure, no network). */
  options?: SelectOption[]
  /** DATA mode: the component fetches + decodes from this url itself (zero app-side JS). */
  url?: string
  /** Which list/parent to load from `url`. */
  rootId?: string | number | null
  label?: string
  placeholder?: string
  multiple?: boolean
  clearable?: boolean
  disabled?: boolean
}

export interface HierarchicalSelectProps {
  modelValue?: string | number | null
  /**
   * Display label for the current `modelValue`. Supply this on edit forms where the parent has
   * already decoded the record — the widget cannot resolve a saved id to a label without an
   * additional network call. Falls back to showing the raw id if omitted.
   */
  modelLabel?: string
  /** Category/tree endpoint — the children of a parent id (categories, locations, org units…). */
  url: string
  /** Top of the tree to load. */
  rootId?: string | number | null
  rootLabel?: string
  label?: string
  placeholder?: string
  /** When false (default) only leaf nodes are selectable. */
  selectBranches?: boolean
  clearable?: boolean
  disabled?: boolean
  emptyText?: string
}

export interface MultiCheckProps {
  modelValue?: (string | number)[]
  /** STATIC mode: options passed directly (pure, no network). */
  options?: SelectOption[]
  /** DATA mode: the component fetches + decodes from this url itself, eagerly on mount
   *  (a checkbox list has no open/closed state to defer loading to, unlike Dropdown). */
  url?: string
  /** Which list/parent to load from `url`. */
  rootId?: string | number | null
  label?: string
  required?: boolean
  error?: string
  disabled?: boolean
  emptyText?: string
  direction?: OptionsDirection
}

export interface RadioGroupProps {
  modelValue?: string | number | null
  options: SelectOption[]
  label?: string
  required?: boolean
  error?: string
  disabled?: boolean
  direction?: OptionsDirection
}

export interface DateFieldProps {
  modelValue?: string
  format?: DateFormat
  label?: string
  required?: boolean
  error?: string
  disabled?: boolean
  min?: string
  max?: string
}

export interface DateRangeProps {
  modelValue?: { from: string; to: string }
  format?: DateFormat
  label?: string
  fromLabel?: string
  toLabel?: string
  required?: boolean
  error?: string
  disabled?: boolean
  min?: string
  max?: string
}

export interface TextFieldProps {
  modelValue?: string
  label?: string
  placeholder?: string
  required?: boolean
  error?: string
  disabled?: boolean
  maxlength?: number
}

export interface TextareaProps {
  modelValue?: string
  label?: string
  placeholder?: string
  required?: boolean
  error?: string
  disabled?: boolean
  rows?: number
  maxlength?: number
}

export interface NumberFieldProps {
  modelValue?: number | null
  label?: string
  placeholder?: string
  required?: boolean
  error?: string
  disabled?: boolean
  min?: number
  max?: number
  step?: number
}

export interface DataTableProps {
  /** The API endpoint to load from (full url including any query parameters). */
  url: string
  /** The OpenCHS resource name (e.g. "cases", "users") — keys into the `_k` schema. */
  resource: string
  /**
   * Optional column selection. Defaults to all fields from the decoded `_k` schema.
   *
   * - A bare string key resolves its label automatically from `_k` (single source of truth).
   * - A `TableColumn` object overrides both key and label (use only when you need a different label).
   *
   * ```
   * :columns="['ref', 'status']"                              // labels from _k
   * :columns="['ref', { key: 'status', label: 'State' }]"    // one explicit override
   * ```
   */
  columns?: (string | TableColumn)[]
  emptyText?: string
}
