import { describe, it, expect, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { useResource } from '../src/data/useResource'
import { setClient } from '../src/data/apiClient'
import type { ApiPayload } from '../src/data/types'

// A `cases` payload in the real wire shape (rows + `_k`). useResource loads it via apiGet, so
// swapping the transport with setClient keeps the test off the network — the one mocking seam.
function casesPayload(names: string[]): ApiPayload {
  return {
    cases: names.map((n, i) => [String(i + 1), n]),
    cases_k: {
      id: ['0', 'id', '', 'ID', ''],
      name: ['1', 'name', '', 'Name', ''],
    },
  }
}

function usersPayload(): ApiPayload {
  return {
    users: [['u1', 'admin', 'Admin']],
    users_k: {
      id: ['0', 'id', '', 'ID', ''],
      username: ['1', 'username', '', 'Username', ''],
      role: ['2', 'role', '', 'Role', '::role:'],
    },
  }
}

// useResource relies on watchEffect, which needs a reactive scope. Run it in an effectScope so the
// effect registers (and re-runs on dependency change) without mounting a component.
function runInScope(fn: () => ReturnType<typeof useResource>) {
  const scope = effectScope()
  let result!: ReturnType<typeof useResource>
  scope.run(() => {
    result = fn()
  })
  return { result, stop: () => scope.stop() }
}

describe('useResource — empty-url guard + reactivity', () => {
  it('does not fetch when url() is empty', async () => {
    const client = vi.fn(async () => casesPayload(['A']))
    setClient(client)

    const { result, stop } = runInScope(() => useResource(() => 'cases', () => ''))
    await flushPromises()

    expect(client).not.toHaveBeenCalled()
    expect(result.records.value).toEqual([])
    expect(result.fields.value).toEqual([])
    expect(result.loading.value).toBe(false)
    expect(result.error.value).toBeNull()
    stop()
  })

  it('fetches + decodes when url() is non-empty', async () => {
    const client = vi.fn(async () => casesPayload(['Alice', 'Bob']))
    setClient(client)

    const { result, stop } = runInScope(() => useResource(() => 'cases', () => '/api/?u=cases'))
    await flushPromises()

    expect(client).toHaveBeenCalledTimes(1)
    expect(result.records.value).toEqual([
      { id: '1', name: 'Alice' },
      { id: '2', name: 'Bob' },
    ])
    expect(result.fields.value.map((f) => f.key)).toEqual(['id', 'name'])
    stop()
  })

  it('fetches only after the url transitions empty -> non-empty (dep still tracked)', async () => {
    const client = vi.fn(async () => casesPayload(['X']))
    setClient(client)
    const url = ref('')

    const { result, stop } = runInScope(() => useResource(() => 'cases', () => url.value))
    await flushPromises()
    expect(client).not.toHaveBeenCalled()
    expect(result.records.value).toEqual([])

    url.value = '/api/?u=cases'
    await nextTick()
    await flushPromises()

    expect(client).toHaveBeenCalledTimes(1)
    expect(result.records.value).toEqual([{ id: '1', name: 'X' }])
    stop()
  })

  it('re-decodes against the new resource when resource changes (fixes silent empty table)', async () => {
    const resource = ref('cases')
    setClient(async () => (resource.value === 'cases' ? casesPayload(['Alice']) : usersPayload()))

    const { result, stop } = runInScope(() => useResource(() => resource.value, () => '/api/'))
    await flushPromises()

    // Initial: cases schema
    expect(result.fields.value.map((f) => f.key)).toEqual(['id', 'name'])
    expect(result.records.value).toEqual([{ id: '1', name: 'Alice' }])

    // Switch resource to users
    resource.value = 'users'
    await nextTick()
    await flushPromises()

    // Must re-decode against users_k — not silently return empty
    expect(result.fields.value.map((f) => f.key)).toEqual(['id', 'username', 'role'])
    expect(result.records.value).toEqual([{ id: 'u1', username: 'admin', role: 'Admin' }])
    stop()
  })

  it('clears records back to empty when the url goes non-empty -> empty', async () => {
    const client = vi.fn(async () => casesPayload(['X']))
    setClient(client)
    const url = ref('/api/?u=cases')

    const { result, stop } = runInScope(() => useResource(() => 'cases', () => url.value))
    await flushPromises()
    expect(result.records.value).toEqual([{ id: '1', name: 'X' }])

    url.value = ''
    await nextTick()
    await flushPromises()

    expect(result.records.value).toEqual([])
    expect(result.loading.value).toBe(false)
    stop()
  })
})
