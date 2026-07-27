<!--
  BaseDate.vue — the DUMB, presentational date/month/datetime primitive (L1).

  A thin wrapper over the native date-family input types — `format` selects which one, so the
  browser's own picker/keyboard support comes for free (no custom JS calendar needed).
-->
<template>
  <BaseField
    :label="label"
    :required="required"
    :error="error"
    :for-id="fieldId"
    :error-id="errorId"
  >
    <input
      :id="fieldId"
      class="ochs-date__control"
      :type="nativeType"
      :value="modelValue"
      :disabled="disabled"
      :min="min"
      :max="max"
      :aria-describedby="error ? errorId : undefined"
      @input="onInput"
      @change="onChange"
    />
  </BaseField>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import BaseField from './BaseField.vue'
import type { DateFormat } from './types'

const generatedId = useId()

const props = withDefaults(
  defineProps<{
    modelValue?: string
    format?: DateFormat
    label?: string
    required?: boolean
    error?: string
    disabled?: boolean
    min?: string
    max?: string
    id?: string
  }>(),
  {
    modelValue: '',
    format: 'date',
    label: '',
    required: false,
    error: '',
    disabled: false,
    min: undefined,
    max: undefined,
    id: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

const fieldId = computed(() => props.id || generatedId)
const errorId = computed(() => `${fieldId.value}-error`)

const nativeType = computed(() => {
  if (props.format === 'month') return 'month'
  if (props.format === 'datetime') return 'datetime-local'
  return 'date'
})

function onInput(e: Event): void {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}

function onChange(e: Event): void {
  emit('change', (e.target as HTMLInputElement).value)
}
</script>

<style scoped>
.ochs-date__control {
  width: 100%;
  max-width: var(--ochs-control-max-width);
  font: var(--ochs-font);
  padding: var(--ochs-space-2) var(--ochs-space-3);
  border: 1px solid var(--ochs-color-border);
  border-radius: var(--ochs-radius);
  background: var(--ochs-color-bg);
  color: var(--ochs-color-text);
}
.ochs-date__control:focus-visible {
  outline: 2px solid var(--ochs-color-accent);
  outline-offset: 1px;
}
.ochs-date__control:disabled {
  background: var(--ochs-color-disabled-bg);
  cursor: not-allowed;
  color: var(--ochs-color-muted);
}
</style>
