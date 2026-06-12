// config.ts — runtime configuration the APPLICATION provides via provide/inject.
//
// Category roots (SEX_ROOT_ID, LOCATION_ROOT_ID, CASE_CATEGORY_ROOT_ID, …) and the API base URL
// are deployment-specific. The schema/components name a root BY KEY; this resolves it to the
// deployment's actual id — which is what lets one component serve Kenya vs Uganda category trees
// (the data-driven property the legacy system had and Helplinev2 lost).

import { inject, provide, type InjectionKey } from 'vue'

export interface OpenchsConfig {
  /** Base URL the data components prepend to relative endpoints (may be ''). */
  baseUrl: string
  /** Named category-tree roots → the deployment's actual ids. */
  categoryRoots: Record<string, string>
}

const FALLBACK: OpenchsConfig = { baseUrl: '', categoryRoots: {} }

export const OPENCHS_CONFIG: InjectionKey<OpenchsConfig> = Symbol('openchs-config')

/** Call from the app root to configure the library for this deployment. */
export function provideOpenchsConfig(config: OpenchsConfig): void {
  provide(OPENCHS_CONFIG, config)
}

/** Read the current config inside a component (falls back to empty defaults). */
export function useOpenchsConfig(): OpenchsConfig {
  return inject(OPENCHS_CONFIG, FALLBACK)
}

/** Resolve a named category root to its deployment id, or `undefined` if not configured. */
export function resolveRoot(key: string, config: OpenchsConfig): string | undefined {
  return config.categoryRoots[key]
}
