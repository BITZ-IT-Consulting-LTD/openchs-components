<!--
  RadioGroup.vue — a generic, static single-choice widget (L3).

  A stable, form-engine-mappable name over BaseOptions with multiple=false fixed. Static-only —
  `options` is a required prop, no fetch (per the blueprint catalogue, a small/static option set
  is the deliberate use case; a dynamic/url variant is a trivial additive change later if needed).
-->
<template>
  <BaseOptions
    :model-value="modelValue"
    :options="options"
    :multiple="false"
    :label="label"
    :required="required"
    :error="error"
    :disabled="disabled"
    :direction="direction"
    @update:model-value="(v) => emit('update:modelValue', v as string | number | null)"
    @change="(v, o) => emit('change', v as string | number | null, o)"
  />
</template>

<script setup lang="ts">
import BaseOptions from '../primitives/BaseOptions.vue'
import type { SelectOption } from '../primitives/types'
import type { RadioGroupProps } from './types'

withDefaults(defineProps<RadioGroupProps>(), {
  modelValue: null,
  label: '',
  required: false,
  error: '',
  disabled: false,
  direction: 'vertical',
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number | null]
  change: [value: string | number | null, option: SelectOption | null]
}>()
</script>
