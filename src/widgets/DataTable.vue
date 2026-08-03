<!--
  DataTable.vue — a url-driven list table (L3 widget).

  The two-tier pattern: this url-aware CONTAINER wraps the dumb `BaseTable` primitive.
  It fetches via `useResource`, decodes the `_k` schema, and derives column headers from
  the field labels automatically — the application layer writes no JS:

    <DataTable url="/api/?u=cases" resource="cases" />

  Pass `columns` to pick or reorder a subset (labels still come from `_k`, no hand-writing):

    <DataTable
      url="/api/?u=cases"
      resource="cases"
      :columns="[{ key: 'ref', label: 'Ref' }, { key: 'status', label: 'Status' }]"
    />
-->
<template>
  <div class="ochs-datatable">
    <p v-if="error" class="ochs-datatable__error">Failed to load data.</p>
    <BaseTable
      :rows="records"
      :columns="resolvedColumns"
      :loading="loading"
      :empty-text="emptyText"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseTable from '../primitives/BaseTable.vue'
import { useResource } from '../data/useResource'
import type { DataTableProps } from './types'

const props = defineProps<DataTableProps>()

const { records, fields, loading, error } = useResource(props.resource, () => props.url)

// Explicit columns prop = pick/reorder a subset. Fallback = all _k fields in schema order.
const resolvedColumns = computed(
  () => props.columns ?? fields.value.map((f) => ({ key: f.key, label: f.label })),
)
</script>

<style scoped>
.ochs-datatable__error {
  padding: var(--ochs-space-3);
  color: var(--ochs-color-error);
  font-size: var(--ochs-font-size-sm);
  margin: 0;
}
</style>
