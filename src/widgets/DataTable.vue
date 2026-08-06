<!--
  DataTable.vue — a url-driven list table (L3 widget).

  The two-tier pattern: this url-aware CONTAINER wraps the dumb `BaseTable` primitive.
  It fetches via `useResource`, decodes the `_k` schema, and derives column headers from
  the field labels automatically — the application layer writes no JS:

    <DataTable url="/api/?u=cases" resource="cases" />

  Pass `columns` to pick or reorder a subset — labels are resolved from `_k` automatically so you
  never hand-write them. Use an object only when you explicitly want a different label:

    <DataTable url="/api/?u=cases" resource="cases" :columns="['ref', 'status']" />
    <DataTable url="/api/?u=cases" resource="cases"
      :columns="['ref', { key: 'status', label: 'State' }]" />
-->
<template>
  <div class="ochs-datatable">
    <p v-if="error" class="ochs-datatable__error">Failed to load data.</p>
    <BaseTable
      :rows="records"
      :columns="resolvedColumns"
      :loading="loading"
      :empty-text="emptyText"
      :clickable="clickable"
      @row-click="(row, i) => emit('row-click', row, i)"
    >
      <template v-if="$slots.actions" #actions="slotProps">
        <slot name="actions" v-bind="slotProps" />
      </template>
    </BaseTable>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseTable from '../primitives/BaseTable.vue'
import { useResource } from '../data/useResource'
import type { DataTableProps } from './types'

const props = defineProps<DataTableProps>()

const emit = defineEmits<{
  /** Fired when a row is clicked or activated via keyboard (requires clickable=true). */
  'row-click': [row: Record<string, string>, index: number]
}>()

const { records, fields, loading, error } = useResource(props.resource, () => props.url)

// Explicit columns prop = pick/reorder a subset. Fallback = all _k fields in schema order.
// A bare string key resolves its label from _k (single source of truth).
// A TableColumn object passes straight through (explicit label override).
const resolvedColumns = computed(() => {
  const cols = props.columns ?? fields.value.map((f) => ({ key: f.key, label: f.label }))
  return cols.map((c) => {
    if (typeof c === 'string') {
      const field = fields.value.find((f) => f.key === c)
      // Only warn after the schema has loaded — avoids a noisy false-positive on initial render.
      if (!field && fields.value.length > 0)
        console.warn(`[DataTable] unknown column key "${c}" — not in _k schema`)
      return { key: c, label: field?.label ?? c }
    }
    return c
  })
})
</script>

<style scoped>
.ochs-datatable__error {
  padding: var(--ochs-space-3);
  color: var(--ochs-color-error);
  font-size: var(--ochs-font-size-sm);
  margin: 0;
}
</style>
