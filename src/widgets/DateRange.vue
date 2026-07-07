<!--
  DateRange.vue — a generic from/to date-range widget (L3).

  Composes two BaseDate PRIMITIVES directly (not the DateField widget) — widgets wrap primitives,
  matching the existing Dropdown/HierarchicalSelect -> BaseSelect precedent, not sibling widgets.
  Own <fieldset><legend> (a multi-control group, same reasoning as BaseOptions — BaseField's
  label-for doesn't fit a group of two controls).

  Wires native min/max cross-constraints for free UX correctness (no custom validation): the
  "from" field's max is capped at the chosen "to" date, and vice versa.
-->
<template>
  <fieldset class="ochs-daterange" :class="{ 'ochs-daterange--error': !!error }">
    <legend v-if="label" class="ochs-daterange__legend">
      {{ label }}<span v-if="required" class="ochs-daterange__req" aria-hidden="true"> *</span>
    </legend>

    <div class="ochs-daterange__group">
      <BaseDate
        :model-value="modelValue.from"
        :format="format"
        :label="fromLabel"
        :disabled="disabled"
        :min="min"
        :max="modelValue.to || max"
        @update:model-value="onFromInput"
        @change="onFromChange"
      />
      <BaseDate
        :model-value="modelValue.to"
        :format="format"
        :label="toLabel"
        :disabled="disabled"
        :min="modelValue.from || min"
        :max="max"
        @update:model-value="onToInput"
        @change="onToChange"
      />
    </div>

    <p v-if="error" class="ochs-daterange__error" role="alert">{{ error }}</p>
  </fieldset>
</template>

<script setup lang="ts">
import BaseDate from '../primitives/BaseDate.vue'
import type { DateRangeProps } from './types'

const props = withDefaults(defineProps<DateRangeProps>(), {
  modelValue: () => ({ from: '', to: '' }),
  format: 'date',
  label: '',
  fromLabel: 'From',
  toLabel: 'To',
  required: false,
  error: '',
  disabled: false,
  min: undefined,
  max: undefined,
})

const emit = defineEmits<{
  'update:modelValue': [value: { from: string; to: string }]
  change: [value: { from: string; to: string }]
}>()

function onFromInput(v: string): void {
  emit('update:modelValue', { from: v, to: props.modelValue.to })
}
function onToInput(v: string): void {
  emit('update:modelValue', { from: props.modelValue.from, to: v })
}
function onFromChange(v: string): void {
  emit('change', { from: v, to: props.modelValue.to })
}
function onToChange(v: string): void {
  emit('change', { from: props.modelValue.from, to: v })
}
</script>

<style scoped>
.ochs-daterange {
  border: 0;
  padding: 0;
  margin: 0;
  font: var(--ochs-font);
}
.ochs-daterange__legend {
  font-weight: 600;
  font-size: var(--ochs-font-size-sm);
  padding: 0;
  margin-bottom: var(--ochs-space-1);
}
.ochs-daterange__req {
  color: var(--ochs-color-accent);
}
.ochs-daterange__group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ochs-space-3);
}
.ochs-daterange__error {
  margin: var(--ochs-space-1) 0 0;
  font-size: var(--ochs-font-size-sm);
  color: var(--ochs-color-error);
}
</style>
