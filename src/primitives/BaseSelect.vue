<!--
  BaseSelect.vue — the DUMB, presentational select (L1 primitive).

  No network, no decoding: it renders the `options` it is given and emits the chosen value.
  This is the unit-testable core. The `Dropdown` widget (L3) wraps it to add `url` loading —
  that is the two-tier pattern (pure primitive + url-aware container).

  Styling references only --ochs-* design tokens (see tokens.css); no framework baked in.
-->
<template>
  <div class="ochs-select" :class="{ 'ochs-select--disabled': disabled }">
    <label v-if="label" class="ochs-select__label" :for="fieldId">{{ label }}</label>

    <button
      :id="fieldId"
      type="button"
      class="ochs-select__control"
      :disabled="disabled"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="toggle"
      @keydown.down.prevent="onOpen"
      @keydown.esc="open = false"
    >
      <span
        class="ochs-select__value"
        :class="{ 'ochs-select__value--placeholder': !hasSelection }"
      >
        {{ displayText }}
      </span>
      <span
        v-if="clearable && hasSelection"
        class="ochs-select__clear"
        role="button"
        aria-label="Clear"
        @click.stop="clear"
        >&times;</span
      >
      <span class="ochs-select__caret" :class="{ 'ochs-select__caret--open': open }">▾</span>
    </button>

    <ul v-if="open" class="ochs-select__menu" role="listbox">
      <li v-if="loading" class="ochs-select__empty">Loading…</li>
      <template v-else>
        <li
          v-for="opt in options"
          :key="opt.value"
          class="ochs-select__option"
          :class="{ 'ochs-select__option--selected': isSelected(opt.value) }"
          role="option"
          :aria-selected="isSelected(opt.value)"
          @click="select(opt)"
        >
          <span v-if="multiple" class="ochs-select__check">{{
            isSelected(opt.value) ? '☑' : '☐'
          }}</span>
          {{ opt.label }}
        </li>
        <li v-if="!options.length" class="ochs-select__empty">{{ emptyText }}</li>
      </template>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import type { SelectOption, SelectModel } from './types'

const generatedId = useId()

const props = withDefaults(
  defineProps<{
    modelValue?: SelectModel
    options?: SelectOption[]
    label?: string
    placeholder?: string
    multiple?: boolean
    clearable?: boolean
    disabled?: boolean
    loading?: boolean
    emptyText?: string
    id?: string
  }>(),
  {
    modelValue: null,
    options: () => [],
    label: '',
    placeholder: 'Select…',
    multiple: false,
    clearable: true,
    disabled: false,
    loading: false,
    emptyText: 'No options',
    id: '',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: SelectModel]
  change: [value: SelectModel, option: SelectOption | null]
  open: []
}>()

const open = ref(false)
const fieldId = computed(() => props.id || generatedId)

function onOpen(): void {
  if (props.disabled) return
  if (!open.value) {
    open.value = true
    emit('open')
  }
}

function toggle(): void {
  if (props.disabled) return
  open.value = !open.value
  if (open.value) emit('open')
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

const hasSelection = computed(() => selectedValues.value.length > 0)

function isSelected(v: string | number): boolean {
  return selectedValues.value.some((x) => x === v)
}

const displayText = computed(() => {
  if (!hasSelection.value) return props.placeholder
  const labels = props.options.filter((o) => isSelected(o.value)).map((o) => o.label)
  return labels.length ? labels.join(', ') : String(props.modelValue)
})

function select(opt: SelectOption): void {
  if (props.multiple) {
    const next = isSelected(opt.value)
      ? selectedValues.value.filter((v) => v !== opt.value)
      : [...selectedValues.value, opt.value]
    emit('update:modelValue', next)
    emit('change', next, opt)
  } else {
    emit('update:modelValue', opt.value)
    emit('change', opt.value, opt)
    open.value = false
  }
}

function clear(): void {
  const empty: SelectModel = props.multiple ? [] : null
  emit('update:modelValue', empty)
  emit('change', empty, null)
}
</script>

<style scoped>
.ochs-select {
  position: relative;
  max-width: var(--ochs-control-max-width);
  font: var(--ochs-font);
}
.ochs-select__label {
  display: block;
  font-weight: 600;
  margin-bottom: var(--ochs-space-1);
  font-size: var(--ochs-font-size-sm);
}
.ochs-select__control {
  width: 100%;
  display: flex;
  align-items: center;
  gap: var(--ochs-space-2);
  padding: var(--ochs-space-2) var(--ochs-space-3);
  border: 1px solid var(--ochs-color-border);
  border-radius: var(--ochs-radius);
  background: var(--ochs-color-bg);
  cursor: pointer;
  text-align: left;
}
.ochs-select__control:focus-visible {
  outline: 2px solid var(--ochs-color-accent);
  outline-offset: 1px;
}
.ochs-select--disabled .ochs-select__control {
  background: var(--ochs-color-disabled-bg);
  cursor: not-allowed;
  color: var(--ochs-color-muted);
}
.ochs-select__value {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ochs-select__value--placeholder {
  color: var(--ochs-color-muted);
}
.ochs-select__clear {
  color: var(--ochs-color-muted);
  font-size: 1.1rem;
  line-height: 1;
}
.ochs-select__caret {
  transition: transform 0.15s;
  font-size: 0.8rem;
  color: var(--ochs-color-muted);
}
.ochs-select__caret--open {
  transform: rotate(180deg);
}
.ochs-select__menu {
  position: absolute;
  z-index: var(--ochs-menu-z);
  top: calc(100% + var(--ochs-space-1));
  left: 0;
  right: 0;
  margin: 0;
  padding: var(--ochs-space-1);
  list-style: none;
  max-height: 240px;
  overflow-y: auto;
  background: var(--ochs-color-bg);
  border: 1px solid var(--ochs-color-border-soft);
  border-radius: var(--ochs-radius);
  box-shadow: var(--ochs-shadow-menu);
}
.ochs-select__option {
  padding: var(--ochs-space-2) var(--ochs-space-3);
  border-radius: var(--ochs-radius-sm);
  cursor: pointer;
  display: flex;
  gap: var(--ochs-space-2);
}
.ochs-select__option:hover {
  background: var(--ochs-color-hover);
}
.ochs-select__option--selected {
  background: var(--ochs-color-accent-soft);
  color: var(--ochs-color-accent-text);
  font-weight: 500;
}
.ochs-select__empty {
  padding: var(--ochs-space-3);
  text-align: center;
  color: var(--ochs-color-muted);
  font-style: italic;
}
</style>
