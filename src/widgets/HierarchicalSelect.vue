<!--
  HierarchicalSelect.vue — generic drill-down (tree) select widget (L3).

  Kimani (2026-06-09): NO loader function on the application side. The component takes a `url`
  (+ `root-id`) and loads/decodes/drills INTERNALLY — categories, locations and org units are the
  same call with a different parent id. Data access goes through the library's apiClient/decode
  (the one seam to mock in tests), via fetchCategoryOptions. Styling references --ochs-* tokens.
-->
<template>
  <div class="ochs-hsel" :class="{ 'ochs-hsel--disabled': disabled }">
    <label v-if="label" class="ochs-hsel__label">{{ label }}</label>

    <button
      type="button"
      class="ochs-hsel__control"
      :disabled="disabled"
      :aria-expanded="open"
      @click="toggle"
    >
      <span class="ochs-hsel__value" :class="{ 'ochs-hsel__value--placeholder': !selected }">
        {{ selected ? selected.label : placeholder }}
      </span>
      <span v-if="clearable && selected" class="ochs-hsel__clear" @click.stop="clear">&times;</span>
      <span class="ochs-hsel__caret" :class="{ 'ochs-hsel__caret--open': open }">▾</span>
    </button>

    <div v-if="open" class="ochs-hsel__menu">
      <div class="ochs-hsel__crumbs">
        <button type="button" class="ochs-hsel__crumb" @click="goToRoot">{{ rootLabel }}</button>
        <template v-for="(node, i) in path" :key="node.value">
          <span class="ochs-hsel__sep">/</span>
          <button type="button" class="ochs-hsel__crumb" @click="goToLevel(i)">
            {{ node.label }}
          </button>
        </template>
      </div>

      <div v-if="loading" class="ochs-hsel__loading">Loading…</div>

      <ul v-else class="ochs-hsel__list" role="listbox">
        <li
          v-for="opt in level"
          :key="opt.value"
          class="ochs-hsel__option"
          :class="{ 'ochs-hsel__option--current': selected && selected.value === opt.value }"
          @click="onClick(opt)"
        >
          <span class="ochs-hsel__optlabel">{{ opt.label }}</span>
          <span v-if="opt.hasChildren" class="ochs-hsel__chev">›</span>
          <button
            v-if="opt.hasChildren && selectBranches"
            type="button"
            class="ochs-hsel__pick"
            @click.stop="choose(opt)"
          >
            select
          </button>
        </li>
        <li v-if="!level.length" class="ochs-hsel__empty">{{ emptyText }}</li>
      </ul>

      <button v-if="path.length" type="button" class="ochs-hsel__back" @click="back">‹ Back</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { fetchCategoryOptions } from '../data/categoryOptions'
import type { Option } from '../data/types'
import type { HierarchicalSelectProps } from './types'

interface Node {
  value: string | number
  label: string
}

const props = withDefaults(defineProps<HierarchicalSelectProps>(), {
  modelValue: null,
  rootId: null,
  rootLabel: 'All',
  label: '',
  placeholder: 'Select…',
  selectBranches: false,
  clearable: true,
  disabled: false,
  emptyText: 'No options',
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number | null]
  change: [value: string | number | null, selected: Node | null, path: Node[]]
}>()

const open = ref(false)
const loading = ref(false)
const loadedRoot = ref(false)
const level = ref<Option[]>([])
const path = ref<Node[]>([])
const selected = ref<Node | null>(null)

async function fetchLevel(parentId: string | number | null): Promise<void> {
  loading.value = true
  try {
    level.value = await fetchCategoryOptions(props.url, parentId)
  } catch (e) {
    level.value = []
    console.error('[HierarchicalSelect] load failed', e)
  } finally {
    loading.value = false
  }
}

async function toggle(): Promise<void> {
  if (props.disabled) return
  open.value = !open.value
  // Load the root once — guard on loadedRoot, not on level length, so an empty/errored root
  // doesn't re-fetch on every open.
  if (open.value && !loadedRoot.value) {
    path.value = []
    await fetchLevel(props.rootId ?? null)
    loadedRoot.value = true
  }
}

async function onClick(opt: Option): Promise<void> {
  let hasChildren = opt.hasChildren
  if (hasChildren === undefined) {
    // unknown -> probe; empty result => treat as leaf
    const kids = await fetchCategoryOptions(props.url, opt.value)
    if (kids.length) {
      path.value.push({ value: opt.value, label: opt.label })
      level.value = kids
      return
    }
    hasChildren = false
  }
  if (hasChildren) {
    path.value.push({ value: opt.value, label: opt.label })
    await fetchLevel(opt.value)
  } else {
    choose(opt)
  }
}

function choose(opt: Option): void {
  selected.value = { value: opt.value, label: opt.label }
  const fullPath: Node[] = [...path.value, { value: opt.value, label: opt.label }]
  emit('update:modelValue', opt.value)
  emit('change', opt.value, selected.value, fullPath)
  open.value = false
}

async function back(): Promise<void> {
  path.value.pop()
  await fetchLevel(
    path.value.length ? path.value[path.value.length - 1].value : (props.rootId ?? null),
  )
}

async function goToRoot(): Promise<void> {
  path.value = []
  await fetchLevel(props.rootId ?? null)
}

async function goToLevel(i: number): Promise<void> {
  path.value = path.value.slice(0, i + 1)
  await fetchLevel(path.value[i].value)
}

function clear(): void {
  selected.value = null
  emit('update:modelValue', null)
  emit('change', null, null, [])
}

// Sync `selected` from the modelValue prop so edit forms display a saved selection on mount
// and update when the parent changes the value externally.
// Guard: skip if selected already matches (avoids overwriting a label the user just chose
// before the v-model round-trip completes).
watch(
  () => props.modelValue,
  (val) => {
    if (val === null || val === undefined) {
      selected.value = null
    } else if (selected.value?.value !== val) {
      selected.value = { value: val, label: props.modelLabel ?? String(val) }
    }
  },
  { immediate: true },
)

watch(
  () => [props.url, props.rootId],
  async () => {
    level.value = []
    path.value = []
    selected.value = null
    loadedRoot.value = false
    // If the menu is open when re-pointed, reload immediately so it isn't left blank.
    if (open.value) {
      await fetchLevel(props.rootId ?? null)
      loadedRoot.value = true
    }
  },
)
</script>

<style scoped>
.ochs-hsel {
  position: relative;
  max-width: var(--ochs-control-max-width);
  font: var(--ochs-font);
}
.ochs-hsel__label {
  display: block;
  font-weight: 600;
  margin-bottom: var(--ochs-space-1);
  font-size: var(--ochs-font-size-sm);
}
.ochs-hsel__control {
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
.ochs-hsel--disabled .ochs-hsel__control {
  background: var(--ochs-color-disabled-bg);
  cursor: not-allowed;
  color: var(--ochs-color-muted);
}
.ochs-hsel__value {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ochs-hsel__value--placeholder {
  color: var(--ochs-color-muted);
}
.ochs-hsel__clear {
  color: var(--ochs-color-muted);
  font-size: 1.1rem;
  line-height: 1;
}
.ochs-hsel__caret {
  transition: transform 0.15s;
  font-size: 0.8rem;
  color: var(--ochs-color-muted);
}
.ochs-hsel__caret--open {
  transform: rotate(180deg);
}
.ochs-hsel__menu {
  position: absolute;
  z-index: var(--ochs-menu-z);
  top: calc(100% + var(--ochs-space-1));
  left: 0;
  right: 0;
  padding: var(--ochs-space-1);
  background: var(--ochs-color-bg);
  border: 1px solid var(--ochs-color-border-soft);
  border-radius: var(--ochs-radius);
  box-shadow: var(--ochs-shadow-menu);
}
.ochs-hsel__crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 2px 4px var(--ochs-space-1);
  border-bottom: 1px solid var(--ochs-color-hover);
  margin-bottom: var(--ochs-space-1);
  font-size: 0.8rem;
}
.ochs-hsel__crumb {
  background: none;
  border: 0;
  color: var(--ochs-color-accent-strong);
  cursor: pointer;
  padding: 0 2px;
}
.ochs-hsel__sep {
  color: var(--ochs-color-border);
}
.ochs-hsel__list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 220px;
  overflow-y: auto;
}
.ochs-hsel__option {
  display: flex;
  align-items: center;
  gap: var(--ochs-space-2);
  padding: var(--ochs-space-2) var(--ochs-space-3);
  border-radius: var(--ochs-radius-sm);
  cursor: pointer;
}
.ochs-hsel__option:hover {
  background: var(--ochs-color-hover);
}
.ochs-hsel__option--current {
  background: var(--ochs-color-accent-soft);
  color: var(--ochs-color-accent-text);
}
.ochs-hsel__optlabel {
  flex: 1;
}
.ochs-hsel__chev {
  color: var(--ochs-color-muted);
}
.ochs-hsel__pick {
  font-size: 0.72rem;
  border: 1px solid var(--ochs-color-accent-soft);
  background: var(--ochs-color-accent-soft);
  color: var(--ochs-color-accent-text);
  border-radius: 4px;
  padding: 1px 6px;
  cursor: pointer;
}
.ochs-hsel__loading,
.ochs-hsel__empty {
  padding: var(--ochs-space-3);
  text-align: center;
  color: var(--ochs-color-muted);
  font-style: italic;
}
.ochs-hsel__back {
  margin-top: var(--ochs-space-1);
  background: none;
  border: 0;
  color: var(--ochs-color-muted);
  cursor: pointer;
  font-size: 0.8rem;
}
</style>
