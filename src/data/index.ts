// The data layer (L2) — the only place the OpenCHS `_k`/`_ctx` envelope is understood.
export { decode } from './decode'
export { apiGet, setSession, setClient, type Transport } from './apiClient'
export { fetchCategoryOptions } from './categoryOptions'
export { useResource, type UseResource } from './useResource'
export {
  provideOpenchsConfig,
  useOpenchsConfig,
  resolveRoot,
  OPENCHS_CONFIG,
  type OpenchsConfig,
} from './config'
export type { KMeta, KSchema, ApiPayload, DecodedField, DecodedResult, Option } from './types'
