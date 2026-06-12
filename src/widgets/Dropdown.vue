<!--
  Dropdown.vue — a GENERIC, parameter-driven select widget (L3).

  The two-tier pattern: this url-aware CONTAINER wraps the dumb `BaseSelect` primitive. It adds
  fetch + decode INTERNALLY, so the application layer writes no JS — it just places the tag:

    <Dropdown url="/api/?u=subcategories" :root-id="SEX_ROOT_ID" label="Sex" v-model="rec.sex" />

  Two modes, same component:
  - STATIC: pass `:options` — forwarded straight to BaseSelect (pure).
  - DATA: pass `url` (+ `root-id`) — loads itself lazily on first open (the black box).
-->
<template>
  <BaseSelect
    :model-value="modelValue"
    :options="options"
    :loading="loading"
    :label="label"
    :placeholder="placeholder"
    :multiple="multiple"
    :clearable="clearable"
    :disabled="disabled"
    @open="ensureLoaded"
    @update:model-value="(v) => emit('update:modelValue', v)"
    @change="(v, o) => emit('change', v, o)"
  />
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseSelect from '../primitives/BaseSelect.vue'
import { fetchCategoryOptions } from '../data/categoryOptions'
import type { SelectOption, SelectModel } from '../primitives/types'
import type { DropdownProps } from './types'

const props = withDefaults(defineProps<DropdownProps>(), {
  modelValue: null,
  options: () => [],
  url: '',
  rootId: null,
  label: '',
  placeholder: 'Select…',
  multiple: false,
  clearable: true,
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: SelectModel]
  change: [value: SelectModel, option: SelectOption | null]
}>()

const fetched = ref<SelectOption[]>([])
const loading = ref(false)
const loadedOnce = ref(false)

async function ensureLoaded(): Promise<void> {
  if (!props.url || loadedOnce.value) return
  loading.value = true
  try {
    const opts = await fetchCategoryOptions(props.url, props.rootId ?? null)
    fetched.value = opts.map((o) => ({ value: o.value, label: o.label }))
    loadedOnce.value = true
  } catch (e) {
    console.error('[Dropdown] load failed', e)
    fetched.value = []
  } finally {
    loading.value = false
  }
}

const options = computed<SelectOption[]>(() => (props.url ? fetched.value : props.options))

// A reused dropdown can be re-pointed at a different endpoint/root; drop the cache so the next
// open reloads instead of showing stale options.
watch(
  () => [props.url, props.rootId],
  () => {
    loadedOnce.value = false
    fetched.value = []
  },
)
</script>
