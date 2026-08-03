<!--
  BaseTable.vue — the DUMB, presentational table (L1 primitive).

  No network, no decoding: it renders the `rows` it is given using the `columns` it is told about.
  This is the unit-testable core. The `DataTable` widget (L3) wraps it to add `url` loading and
  derives columns from the decoded `_k` schema — that is the two-tier pattern.

  Styling references only --ochs-* design tokens (tokens.css); no framework baked in.
-->
<template>
  <div class="ochs-tbl">
    <div v-if="loading" class="ochs-tbl__loading">Loading…</div>
    <table v-else class="ochs-tbl__table">
      <thead>
        <tr>
          <th v-for="col in columns" :key="col.key" class="ochs-tbl__th">{{ col.label }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!rows.length">
          <td :colspan="columns.length || 1" class="ochs-tbl__empty">{{ emptyText }}</td>
        </tr>
        <tr v-for="(row, i) in rows" :key="i" class="ochs-tbl__row">
          <td v-for="col in columns" :key="col.key" class="ochs-tbl__td">{{ row[col.key] }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { TableColumn } from './types'

withDefaults(
  defineProps<{
    rows?: Record<string, string>[]
    columns?: TableColumn[]
    loading?: boolean
    emptyText?: string
  }>(),
  {
    rows: () => [],
    columns: () => [],
    loading: false,
    emptyText: 'No data',
  },
)
</script>

<style scoped>
.ochs-tbl {
  width: 100%;
  font: var(--ochs-font);
}
.ochs-tbl__loading {
  padding: var(--ochs-space-3);
  text-align: center;
  color: var(--ochs-color-muted);
  font-style: italic;
}
.ochs-tbl__table {
  width: 100%;
  border-collapse: collapse;
}
.ochs-tbl__th {
  padding: var(--ochs-space-2) var(--ochs-space-3);
  text-align: left;
  font-size: var(--ochs-font-size-sm);
  font-weight: 600;
  color: var(--ochs-color-muted);
  border-bottom: 2px solid var(--ochs-color-border);
  white-space: nowrap;
}
.ochs-tbl__row:hover {
  background: var(--ochs-color-hover);
}
.ochs-tbl__td {
  padding: var(--ochs-space-2) var(--ochs-space-3);
  border-bottom: 1px solid var(--ochs-color-border-soft);
  font-size: var(--ochs-font-size-sm);
}
.ochs-tbl__empty {
  padding: var(--ochs-space-3);
  text-align: center;
  color: var(--ochs-color-muted);
  font-style: italic;
}
</style>
