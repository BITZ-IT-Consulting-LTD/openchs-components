// useResource.ts — a composable that loads a resource and exposes decoded rows reactively.
// The reactive `url`/`params` getters re-trigger a load when their dependencies change.

import { ref, watchEffect, type Ref } from 'vue'
import { apiGet } from './apiClient'
import { decode } from './decode'
import type { DecodedField } from './types'

export interface UseResource {
  records: Ref<Record<string, string>[]>
  fields: Ref<DecodedField[]>
  loading: Ref<boolean>
  error: Ref<Error | null>
  reload: () => Promise<void>
}

export function useResource(
  resource: string,
  url: () => string,
  params?: () => Record<string, string | number>,
): UseResource {
  const records = ref<Record<string, string>[]>([])
  const fields = ref<DecodedField[]>([])
  const loading = ref(false)
  const error = ref<Error | null>(null)

  async function reload(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const payload = await apiGet(url(), params ? params() : {})
      const decoded = decode(resource, payload)
      records.value = decoded.records
      fields.value = decoded.fields
    } catch (e) {
      error.value = e as Error
      records.value = []
      fields.value = []
    } finally {
      loading.value = false
    }
  }

  // Tracks reactive deps read synchronously inside url()/params() and reloads on change.
  watchEffect(() => {
    void reload()
  })

  return { records, fields, loading, error, reload }
}
