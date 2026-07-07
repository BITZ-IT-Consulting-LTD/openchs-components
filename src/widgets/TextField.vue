<!--
  TextField.vue — a thin, generic single-line text widget (L3).

  A stable, form-engine-mappable name over BaseInput (as='input' type='text'). No fetch, nothing
  to fetch — this is a pure forward, kept as a real widget file (not a re-export) so it has its
  own named Props for decision #14.
-->
<template>
  <BaseInput
    as="input"
    type="text"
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
import type { TextFieldProps } from './types'

withDefaults(defineProps<TextFieldProps>(), {
  modelValue: '',
  label: '',
  placeholder: '',
  required: false,
  error: '',
  disabled: false,
  maxlength: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()
</script>
