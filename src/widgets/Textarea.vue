<!--
  Textarea.vue — a thin, generic multi-line text widget (L3).

  A stable, form-engine-mappable name over BaseInput (as='textarea'). Pure forward, no fetch.
-->
<template>
  <BaseInput
    as="textarea"
    :rows="rows"
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :required="required"
    :error="error"
    :disabled="disabled"
    :maxlength="maxlength"
    @update:model-value="(v) => emit('update:modelValue', v)"
    @change="(v) => emit('change', v)"
  />
</template>

<script setup lang="ts">
import BaseInput from '../primitives/BaseInput.vue'
import type { TextareaProps } from './types'

withDefaults(defineProps<TextareaProps>(), {
  modelValue: '',
  label: '',
  placeholder: '',
  required: false,
  error: '',
  disabled: false,
  rows: 3,
  maxlength: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()
</script>
