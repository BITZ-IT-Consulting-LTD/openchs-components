<!--
  NumberField.vue — a generic numeric widget (L3), the one widget with real coercion logic.

  Deliberately built on BaseInput's type="text" + inputmode="decimal", NOT type="number": native
  number inputs sanitize their `.value` to "" for any string that isn't a complete, valid finite
  number (verified against jsdom/the HTML spec) — so a transient state like "-" or a trailing "."
  never reaches JS at all, breaking any attempt to buffer it. Building on `text` sidesteps that
  entirely while `inputmode="decimal"` still gets the numeric keyboard on mobile.

  Keeps a local string buffer so the user can type "-", "1.", etc. without the round-tripped
  numeric v-model clobbering their in-progress keystrokes. The buffer only resyncs from
  `modelValue` on a genuine EXTERNAL change (not our own emit echoing back through the parent).
-->
<template>
  <BaseInput
    as="input"
    type="text"
    inputmode="decimal"
    :model-value="buffer"
    :label="label"
    :placeholder="placeholder"
    :required="required"
    :error="error"
    :disabled="disabled"
    :min="min"
    :max="max"
    :step="step"
    @update:model-value="onInput"
    @change="onChange"
  />
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import BaseInput from '../primitives/BaseInput.vue'
import type { NumberFieldProps } from './types'

const props = withDefaults(defineProps<NumberFieldProps>(), {
  modelValue: null,
  label: '',
  placeholder: '',
  required: false,
  error: '',
  disabled: false,
  min: undefined,
  max: undefined,
  step: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  change: [value: number | null]
}>()

function toBufferString(v: number | null): string {
  return v == null ? '' : String(v)
}

const buffer = ref(toBufferString(props.modelValue ?? null))
// Tracks the last value WE emitted, so the external-change watcher below can tell "the parent's
// modelValue changed because our own emit round-tripped back" apart from "something else reset
// this field" — only the latter should overwrite in-progress typing.
let lastEmitted: number | null = props.modelValue ?? null

/** '' -> null (cleared); a finite numeric string -> that number; anything else (a transient
 *  in-progress string like "-", ".", "1." mid-typing) -> undefined, meaning "not ready yet". */
function coerce(str: string): number | null | undefined {
  if (str === '') return null
  const n = Number(str)
  return Number.isFinite(n) ? n : undefined
}

function onInput(str: string): void {
  buffer.value = str
  const coerced = coerce(str)
  if (coerced === undefined) return
  lastEmitted = coerced
  emit('update:modelValue', coerced)
}

function onChange(str: string): void {
  const coerced = coerce(str)
  if (coerced === undefined) return
  lastEmitted = coerced
  emit('change', coerced)
}

watch(
  () => props.modelValue,
  (v) => {
    const next = v ?? null
    if (next === lastEmitted) return
    lastEmitted = next
    buffer.value = toBufferString(next)
  },
)
</script>
