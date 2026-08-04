// @bitz-it-consulting-ltd/components — public entry (Phase 1: primitives + data + widgets).
//
// The form-engine (Phase 3) and telephony (Phase 4) layers ship as separate subpath entries when
// they exist; they are intentionally NOT re-exported here. Import design tokens once at the app
// root:  import '@bitz-it-consulting-ltd/components/styles'

// L1 — presentational primitives
export { BaseSelect, BaseField, BaseInput, BaseDate, BaseOptions, BaseTable } from './primitives'
export type {
  SelectOption,
  SelectModel,
  OptionsDirection,
  DateFormat,
  TableColumn,
} from './primitives/types'

// L2 — the data layer (the one `_k` envelope adapter + config + transport)
export {
  decode,
  apiGet,
  setSession,
  setClient,
  fetchCategoryOptions,
  useResource,
  provideOpenchsConfig,
  useOpenchsConfig,
  resolveRoot,
  OPENCHS_CONFIG,
} from './data'
export type {
  Transport,
  UseResource,
  OpenchsConfig,
  KMeta,
  KSchema,
  ApiPayload,
  DecodedField,
  DecodedResult,
  Option,
} from './data'

// L3 — widgets
export {
  Dropdown,
  HierarchicalSelect,
  MultiCheck,
  RadioGroup,
  DateField,
  DateRange,
  TextField,
  Textarea,
  NumberField,
  DataTable,
} from './widgets'
export type {
  DropdownProps,
  HierarchicalSelectProps,
  MultiCheckProps,
  RadioGroupProps,
  DateFieldProps,
  DateRangeProps,
  TextFieldProps,
  TextareaProps,
  NumberFieldProps,
  DataTableProps,
} from './widgets'
