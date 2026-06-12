// Widget prop contracts (L3). Per decision #14, a widget's typed props ARE its parameter
// contract — the dynamic-form-engine (Phase 3) maps a schema's field onto exactly these.

import type { SelectOption, SelectModel } from '../primitives/types'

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
