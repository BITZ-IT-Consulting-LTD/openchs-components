<!--
  BaseOptions.vue — the DUMB, presentational option-group primitive (L1).

  Backs both RadioGroup (multiple=false) and MultiCheck (multiple=true) via one `multiple` prop,
  mirroring how BaseSelect already unifies single/multi-select behind one prop — same selection
  logic, just native <input type="radio"|"checkbox"> instead of a custom listbox, which gives
  keyboard support (arrow-key group nav, space-toggle) for free.

  A <fieldset><legend> is used instead of BaseField: BaseField's `<label :for>` fits exactly one
  control, and this primitive renders a GROUP of controls.
-->
<template>
  <fieldset class="ochs-options" :class="{ 'ochs-options--error': !!error }">
    <legend v-if="label" class="ochs-options__legend">
      {{ label }}<span v-if="required" class="ochs-options__req" aria-hidden="true"> *</span>
    </legend>

    <div
      class="ochs-options__group"
      :class="{ 'ochs-options__group--horizontal': direction === 'horizontal' }"
      :role="multiple ? 'group' : 'radiogroup'"
      :aria-describedby="error ? errorId : undefined"
    >
      <div v-if="loading" class="ochs-options__empty">Loading…</div>
      <template v-else>
        <label
          v-for="(opt, i) in options"
          :key="opt.value"
          class="ochs-options__option"
          :for="optionId(i)"
        >
          <input
            :id="optionId(i)"
            class="ochs-options__input"
            :type="multiple ? 'checkbox' : 'radio'"
            :name="multiple ? undefined : groupId"
            :value="opt.value"
            :checked="isSelected(opt.value)"
            :disabled="disabled"
            @change="onSelect(opt)"
          />
          <span class="ochs-options__label">{{ opt.label }}</span>
        </label>
        <div v-if="!options.length" class="ochs-options__empty">{{ emptyText }}</div>
      </template>
    </div>

    <p v-if="error" :id="errorId" class="ochs-options__error" role="alert">{{ error }}</p>
  </fieldset>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import type { SelectOption, SelectModel, OptionsDirection } from './types'

const generatedId = useId()

const props = withDefaults(
  defineProps<{
    modelValue?: SelectModel
    options?: SelectOption[]
    multiple?: boolean
    label?: string
    required?: boolean
    error?: string
    disabled?: boolean
    loading?: boolean
    emptyText?: string
    direction?: OptionsDirection
    id?: string
  }>(),
  {
    modelValue: null,
    options: () => [],
    multiple: false,
    label: '',
    required: false,
    error: '',
    disabled: false,
    loading: false,
    emptyText: 'No options',
    direction: 'vertical',
    id: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: SelectModel]
  change: [value: SelectModel, option: SelectOption | null]
}>()

// Per-instance unique — two BaseOptions/RadioGroup mounted on one page must not share native
// radio exclusivity (the same useId() class of bug BaseSelect's fieldId fix addressed).
const groupId = computed(() => props.id || generatedId)
const errorId = computed(() => `${groupId.value}-error`)

function optionId(i: number): string {
  return `${groupId.value}-${i}`
}

const selectedValues = computed<(string | number)[]>(() =>
  props.multiple
    ? Array.isArray(props.modelValue)
      ? props.modelValue
      : []
    : props.modelValue == null || props.modelValue === ''
      ? []
      : [props.modelValue as string | number],
)

function isSelected(v: string | number): boolean {
  return selectedValues.value.some((x) => x === v)
}

function onSelect(opt: SelectOption): void {
  if (props.multiple) {
    const next = isSelected(opt.value)
      ? selectedValues.value.filter((v) => v !== opt.value)
      : [...selectedValues.value, opt.value]
    emit('update:modelValue', next)
    emit('change', next, opt)
  } else {
    emit('update:modelValue', opt.value)
    emit('change', opt.value, opt)
  }
}
</script>

<style scoped>
.ochs-options {
  border: 0;
  padding: 0;
  margin: 0;
  font: var(--ochs-font);
}
.ochs-options__legend {
  font-weight: 600;
  font-size: var(--ochs-font-size-sm);
  padding: 0;
  margin-bottom: var(--ochs-space-1);
}
.ochs-options__req {
  color: var(--ochs-color-accent);
}
.ochs-options__group {
  display: flex;
  flex-direction: column;
  gap: var(--ochs-space-2);
}
.ochs-options__group--horizontal {
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--ochs-space-3);
}
.ochs-options__option {
  display: inline-flex;
  align-items: center;
  gap: var(--ochs-space-2);
  cursor: pointer;
}
.ochs-options__input:disabled {
  cursor: not-allowed;
}
.ochs-options__input:disabled ~ .ochs-options__label {
  color: var(--ochs-color-muted);
  cursor: not-allowed;
}
.ochs-options__empty {
  color: var(--ochs-color-muted);
  font-style: italic;
  font-size: var(--ochs-font-size-sm);
}
.ochs-options__error {
  margin: var(--ochs-space-1) 0 0;
  font-size: var(--ochs-font-size-sm);
  color: var(--ochs-color-error);
}
</style>
