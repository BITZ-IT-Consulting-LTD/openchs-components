<!--
  BaseInput.vue — the DUMB, presentational text/number/textarea primitive (L1).

  Backs three widgets (TextField/Textarea/NumberField) via `as`+`type` rather than three
  separate primitives — the DOM/behavior overlap (label, error, disabled, string modelValue,
  native input/change events) is ~90%; only the root tag and a `rows` prop differ.

  Always emits a raw string — widgets (e.g. NumberField) own their own coercion.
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
      v-if="as === 'input'"
      :id="fieldId"
      class="ochs-input__control"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      :min="min"
      :max="max"
      :step="step"
      :inputmode="inputmode"
      :aria-describedby="error ? errorId : undefined"
      @input="onInput"
      @change="onChange"
    />
    <textarea
      v-else
      :id="fieldId"
      class="ochs-input__control ochs-input__control--textarea"
      :rows="rows"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      :aria-describedby="error ? errorId : undefined"
      @input="onInput"
      @change="onChange"
    />
  </BaseField>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import BaseField from './BaseField.vue'

const generatedId = useId()

const props = withDefaults(
  defineProps<{
    modelValue?: string
    as?: 'input' | 'textarea'
    type?: 'text' | 'number'
    rows?: number
    label?: string
    placeholder?: string
    required?: boolean
    error?: string
    disabled?: boolean
    maxlength?: number
    min?: number
    max?: number
    step?: number
    /** e.g. 'decimal' — hints a numeric software keyboard on mobile without native type="number"
     *  sanitization (which erases any in-progress invalid string like "-" or "12." before JS
     *  ever sees it — unsuitable for a widget that needs to buffer transient typing states). */
    inputmode?: 'text' | 'decimal' | 'numeric'
    id?: string
  }>(),
  {
    modelValue: '',
    as: 'input',
    type: 'text',
    rows: 3,
    label: '',
    placeholder: '',
    required: false,
    error: '',
    disabled: false,
    maxlength: undefined,
    min: undefined,
    max: undefined,
    step: undefined,
    inputmode: undefined,
    id: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

const fieldId = computed(() => props.id || generatedId)
const errorId = computed(() => `${fieldId.value}-error`)

function onInput(e: Event): void {
  const value = (e.target as HTMLInputElement | HTMLTextAreaElement).value
  emit('update:modelValue', value)
}

function onChange(e: Event): void {
  const value = (e.target as HTMLInputElement | HTMLTextAreaElement).value
  emit('change', value)
}
</script>

<style scoped>
.ochs-input__control {
  width: 100%;
  max-width: var(--ochs-control-max-width);
  font: var(--ochs-font);
  padding: var(--ochs-space-2) var(--ochs-space-3);
  border: 1px solid var(--ochs-color-border);
  border-radius: var(--ochs-radius);
  background: var(--ochs-color-bg);
  color: var(--ochs-color-text);
}
.ochs-input__control:focus-visible {
  outline: 2px solid var(--ochs-color-accent);
  outline-offset: 1px;
}
.ochs-input__control:disabled {
  background: var(--ochs-color-disabled-bg);
  cursor: not-allowed;
  color: var(--ochs-color-muted);
}
.ochs-input__control--textarea {
  resize: vertical;
}
</style>
