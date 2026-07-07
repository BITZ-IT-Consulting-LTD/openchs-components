<!--
  MultiCheck.vue — a generic, parameter-driven multi-select checkbox widget (L3).

  Two modes, same as Dropdown:
  - STATIC: pass `:options` — forwarded straight to BaseOptions (pure).
  - DATA: pass `url` (+ `root-id`) — loads itself internally (the black box), zero app-side JS.

  Unlike Dropdown, loading is EAGER on mount, not lazy-on-open: a checkbox list has no open/closed
  state to defer to, the options must simply be there. It also refetches immediately (not just
  cache-invalidates) when `url`/`rootId` change, guarded by a latest-wins sequence number so a
  slow, superseded request can never clobber a newer one.
-->
<template>
  <BaseOptions
    :model-value="modelValue"
    :options="options"
    :multiple="true"
    :loading="loading"
    :label="label"
    :required="required"
    :error="error"
    :disabled="disabled"
    :empty-text="emptyText"
    :direction="direction"
    @update:model-value="(v) => emit('update:modelValue', v as (string | number)[])"
    @change="(v, o) => emit('change', v as (string | number)[], o)"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import BaseOptions from '../primitives/BaseOptions.vue'
import { fetchCategoryOptions } from '../data/categoryOptions'
import type { SelectOption } from '../primitives/types'
import type { MultiCheckProps } from './types'

const props = withDefaults(defineProps<MultiCheckProps>(), {
  modelValue: () => [],
  options: () => [],
  url: '',
  rootId: null,
  label: '',
  required: false,
  error: '',
  disabled: false,
  emptyText: 'No options',
  direction: 'vertical',
})

const emit = defineEmits<{
  'update:modelValue': [value: (string | number)[]]
  change: [value: (string | number)[], option: SelectOption | null]
}>()

const fetched = ref<SelectOption[]>([])
const loading = ref(false)
// Latest-wins sequence guard: a slow, superseded request must never clobber a newer result.
let seq = 0

async function load(): Promise<void> {
  if (!props.url) return
  const ticket = ++seq
  loading.value = true
  try {
    const opts = await fetchCategoryOptions(props.url, props.rootId ?? null)
    if (ticket !== seq) return // a newer load started while this one was in flight — drop it
    fetched.value = opts.map((o) => ({ value: o.value, label: o.label }))
  } catch (e) {
    if (ticket !== seq) return
    console.error('[MultiCheck] load failed', e)
    fetched.value = []
  } finally {
    if (ticket === seq) loading.value = false
  }
}

const options = computed<SelectOption[]>(() => (props.url ? fetched.value : props.options))

onMounted(load)
// `watch` (no `immediate`) only fires on subsequent changes — onMounted already covers the
// first load, so this never double-fetches on mount.
watch(() => [props.url, props.rootId], load)
</script>
