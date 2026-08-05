// harness.ts — IIFE entry for the legacy-page strangler harness.
//
// NOT part of the published library. This is a thin mount-helper that the
// legacy PHP page loads as a plain <script> tag during the Phase-2 migration.
// It is built separately with `npm run build:harness` → dist/harness.iife.js.
//
// Exposed on window.OpenchsComponents:
//
//   OpenchsComponents.setSession(id)
//     — call with ss[0][0] after the legacy login completes
//
//   OpenchsComponents.mountDataTable(target, options) → app | null
//     — target: CSS selector string or Element
//     — options: { url, resource, columns?, emptyText?, baseUrl? }
//
//   OpenchsComponents.unmountAll()
//     — tear down every mounted island (useful on logout / tab switch)

import { createApp, type App } from 'vue'
import DataTable from './widgets/DataTable.vue'
import { setSession } from './data/apiClient'
import { OPENCHS_CONFIG, type OpenchsConfig } from './data/config'
import type { DataTableProps } from './widgets/types'

export { setSession }

interface MountOptions extends DataTableProps {
  /** Base URL prepended to relative endpoints — set to the PHP app's root, e.g. '/helpline'. */
  baseUrl?: string
}

const _mounted: App[] = []

/**
 * Mount a DataTable Vue island inside a legacy-page element.
 *
 * ```js
 * OpenchsComponents.setSession(ss[0][0])
 * OpenchsComponents.mountDataTable('#ochs-users-list', {
 *   url:      '/helpline/api/?u=users',
 *   resource: 'users',
 * })
 * ```
 */
export function mountDataTable(target: string | Element, options: MountOptions): App | null {
  const { baseUrl = '', ...props } = options
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) {
    console.error('[OpenCHS] mount target not found:', target)
    return null
  }

  const config: OpenchsConfig = { baseUrl, categoryRoots: {} }
  // createApp's second arg is typed as Record<string,unknown>; cast through unknown.
  const app = createApp(DataTable, props as unknown as Record<string, unknown>)
  app.provide(OPENCHS_CONFIG, config)
  app.mount(el)
  _mounted.push(app)
  return app
}

/** Unmount all active islands — call on logout or when tearing down the harness. */
export function unmountAll(): void {
  _mounted.forEach((a) => a.unmount())
  _mounted.length = 0
}
