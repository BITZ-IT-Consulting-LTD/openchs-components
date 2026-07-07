<!--
  DateField.vue — a thin, generic single date/month/datetime widget (L3).

  A stable, form-engine-mappable name over BaseDate. Pure forward, no fetch.
-->
<template>
  <BaseDate
    :model-value="modelValue"
    :format="format"
    :label="label"
    :required="required"
    :error="error"
    :disabled="disabled"
    :min="min"
    :max="max"
    @update:model-value="(v) => emit('update:modelValue', v)"
    @change="(v) => emit('change', v)"
  />
</template>

<script setup lang="ts">
import BaseDate from '../primitives/BaseDate.vue'
import type { DateFieldProps } from './types'

withDefaults(defineProps<DateFieldProps>(), {
  modelValue: '',
  format: 'date',
  label: '',
  required: false,
  error: '',
  disabled: false,
  min: undefined,
  max: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()
</script>
