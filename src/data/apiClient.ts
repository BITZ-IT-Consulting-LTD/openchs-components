// apiClient.ts — configured API access for the library (base URL + session header).
// Lives in the LIBRARY. The application layer never writes fetch/axios calls for data.
//
// It is also the single seam to mock in tests: `setClient(fn)` swaps the transport, so the
// components stay testable without a network (the "pure core + thin data layer" split).

import type { ApiPayload } from './types'

export type Transport = (
  url: string,
  params: Record<string, string | number>,
) => Promise<ApiPayload>

let sessionId: string | null = null
let transport: Transport = defaultTransport

/** Set the Session-Id sent on every request (the app provides it after login). */
export function setSession(id: string | null): void {
  sessionId = id
}

/** Swap the transport — used by tests and Storybook to avoid a real network. */
export function setClient(fn: Transport): void {
  transport = fn
}

async function defaultTransport(
  url: string,
  params: Record<string, string | number>,
): Promise<ApiPayload> {
  const entries = Object.entries(params).map(([k, v]) => [k, String(v)] as [string, string])
  const qs = new URLSearchParams(entries).toString()
  const res = await fetch(qs ? `${url}?${qs}` : url, {
    headers: {
      Accept: 'application/json',
      ...(sessionId ? { 'Session-Id': sessionId } : {}),
    },
  })
  if (!res.ok) throw new Error(`API ${res.status} for ${url}`)
  return (await res.json()) as ApiPayload
}

/** GET a payload from the configured transport. */
export function apiGet(
  url: string,
  params: Record<string, string | number> = {},
): Promise<ApiPayload> {
  return transport(url, params)
}
