<!--
  The playground: every widget in the catalogue, rendered, interactive, next to the value it
  emits. This is the fastest way to understand the library — read this file alongside the running
  page and you have the whole Phase-1 surface.

  Note what is NOT here: no fetch, no axios, no loader functions, no option-mapping code. The
  DATA-mode widgets take a `url` and do it themselves. That zero-JS application layer is the
  library's central design rule (decision #2).
-->
<template>
  <main>
    <h1>@openchs/components — playground</h1>
    <p class="lede">
      Phase-1 catalogue. Data-mode widgets are served by <code>playground/mockApi.ts</code>, a fake
      OpenCHS backend returning the real <code>_k</code> envelope — no server or session needed.
    </p>

    <h2>Static widgets</h2>
    <p class="section-note">Pure and presentational: options in, value out. No network.</p>

    <Story title="TextField" :value="rec.name">
      <TextField v-model="rec.name" label="Client name" placeholder="e.g. Amina Otieno" required />
    </Story>

    <Story title="Textarea" :value="rec.narrative">
      <Textarea v-model="rec.narrative" label="Narrative" :rows="3" :maxlength="200" />
    </Story>

    <Story title="NumberField" :value="rec.age">
      <NumberField v-model="rec.age" label="Age" :min="0" :max="120" />
    </Story>

    <Story title="DateField" :value="rec.dob">
      <DateField v-model="rec.dob" label="Date of birth" :max="today" />
    </Story>

    <Story title="DateRange" note="One v-model holding {from, to}." :value="rec.reported">
      <DateRange v-model="rec.reported" label="Reported between" />
    </Story>

    <Story title="RadioGroup" :value="rec.priority">
      <RadioGroup
        v-model="rec.priority"
        label="Priority"
        :options="PRIORITIES"
        direction="horizontal"
      />
    </Story>

    <Story
      title="Dropdown — static mode"
      note="Pass :options and it stays pure."
      :value="rec.status"
    >
      <Dropdown v-model="rec.status" label="Case status" :options="STATUSES" />
    </Story>

    <Story title="MultiCheck — static mode" :value="rec.services">
      <MultiCheck v-model="rec.services" label="Services offered" :options="SERVICES" />
    </Story>

    <h2>Data widgets</h2>
    <p class="section-note">
      Give them a <code>url</code> and a root id; they fetch, decode the <code>_k</code> envelope
      and render. The application writes no data JS. Watch the 250&nbsp;ms mock latency to see the
      loading states.
    </p>

    <Story
      title="Dropdown — data mode"
      note="Loads lazily on first open, then caches until url/root-id changes."
      :value="rec.sex"
    >
      <Dropdown v-model="rec.sex" label="Sex" :url="CATEGORY_URL" :root-id="ROOTS.SEX_ROOT_ID" />
    </Story>

    <Story
      title="MultiCheck — data mode"
      note="Loads eagerly on mount — a checkbox list has no open event to defer to."
      :value="rec.categories"
    >
      <MultiCheck
        v-model="rec.categories"
        label="Case categories (top level)"
        :url="CATEGORY_URL"
        :root-id="ROOTS.CASE_CATEGORY_ROOT_ID"
      />
    </Story>

    <Story
      title="HierarchicalSelect — case category"
      note="Two levels. Only leaves are selectable by default."
      :value="rec.category"
    >
      <HierarchicalSelect
        v-model="rec.category"
        label="Category"
        :url="CATEGORY_URL"
        :root-id="ROOTS.CASE_CATEGORY_ROOT_ID"
        root-label="Category"
      />
    </Story>

    <Story
      title="HierarchicalSelect — location"
      note="Same component, same url — only the root id differs. That is the whole point."
      :value="rec.location"
    >
      <HierarchicalSelect
        v-model="rec.location"
        label="Location"
        :url="CATEGORY_URL"
        :root-id="ROOTS.LOCATION_ROOT_ID"
        root-label="County"
      />
    </Story>

    <Story
      title="HierarchicalSelect — branches selectable"
      note="select-branches lets a parent node be chosen, for 'anywhere in Nairobi' style filters."
      :value="rec.area"
    >
      <HierarchicalSelect
        v-model="rec.area"
        label="Area"
        :url="CATEGORY_URL"
        :root-id="ROOTS.LOCATION_ROOT_ID"
        root-label="County"
        select-branches
      />
    </Story>

    <h2>Data table</h2>
    <p class="section-note">
      Give it a <code>url</code> and a <code>resource</code> name; columns are derived from the
      <code>_k</code> labels automatically — no per-screen column config needed.
    </p>

    <Story
      title="DataTable — all columns (default)"
      note="Column headers come directly from _k labels."
    >
      <DataTable url="/api/?u=cases" resource="cases" />
    </Story>

    <Story
      title="DataTable — column subset"
      note="Bare string keys: labels come from _k automatically. Use an object only to override."
    >
      <DataTable
        url="/api/?u=cases"
        resource="cases"
        :columns="['ref', 'name', { key: 'status', label: 'State' }]"
      />
    </Story>

    <Story
      title="DataTable — clickable rows + actions slot"
      note="clickable=true makes rows emit row-click. The actions slot adds per-row controls; its clicks don't bubble to row-click."
      :value="clickedRow"
    >
      <DataTable
        url="/api/?u=cases"
        resource="cases"
        clickable
        @row-click="(row) => (clickedRow = row)"
      >
        <template #actions="{ row }">
          <button class="pg-btn" @click.stop="clickedRow = { ...row, _action: 'edit' }">
            Edit
          </button>
        </template>
      </DataTable>
    </Story>

    <h2>The whole record</h2>
    <p class="section-note">
      What an application layer would submit. Every value above landed here through
      <code>v-model</code> alone.
    </p>
    <pre class="record">{{ JSON.stringify(rec, null, 2) }}</pre>
  </main>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  Dropdown,
  HierarchicalSelect,
  MultiCheck,
  RadioGroup,
  DateField,
  DateRange,
  TextField,
  Textarea,
  NumberField,
  DataTable,
  provideOpenchsConfig,
} from '../src'
import Story from './Story.vue'
import { ROOTS } from './mockApi'

// The deployment config an application root provides: base url + the named category roots. A
// Kenyan and a Ugandan deployment differ here and nowhere else.
provideOpenchsConfig({ baseUrl: '', categoryRoots: ROOTS })

const CATEGORY_URL = '/api/?u=subcategories'
const today = new Date().toISOString().slice(0, 10)

const STATUSES = [
  { value: '1', label: 'Open' },
  { value: '2', label: 'Escalated' },
  { value: '3', label: 'Closed' },
]

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const SERVICES = [
  { value: 'counselling', label: 'Counselling' },
  { value: 'medical', label: 'Medical referral' },
  { value: 'legal', label: 'Legal aid' },
  { value: 'shelter', label: 'Shelter' },
]

const clickedRow = ref<Record<string, string> | null>(null)

const rec = reactive({
  name: '',
  narrative: '',
  age: null as number | null,
  dob: '',
  reported: { from: '', to: '' },
  priority: null as string | null,
  status: null as string | null,
  services: [] as (string | number)[],
  sex: null as string | null,
  categories: [] as (string | number)[],
  category: null as string | null,
  location: null as string | null,
  area: null as string | null,
})
</script>

<style scoped>
main {
  max-width: 60rem;
  margin: 0 auto;
  padding: 2rem 1.25rem 4rem;
}
h1 {
  font-size: 1.4rem;
  margin: 0 0 0.5rem;
}
h2 {
  font-size: 1.05rem;
  margin: 2rem 0 0.25rem;
  padding-top: 1rem;
  border-top: 1px solid var(--ochs-color-border, #d7dbe0);
}
.lede,
.section-note {
  color: #5b6470;
  font-size: 0.85rem;
  margin: 0 0 1.25rem;
  line-height: 1.6;
}
.section-note {
  margin-bottom: 1rem;
}
code {
  background: #eef0f3;
  padding: 0.1em 0.35em;
  border-radius: 3px;
  font-size: 0.9em;
}
.record {
  background: #1f2530;
  color: #d7e3f4;
  padding: 1rem;
  border-radius: 6px;
  font-size: 0.8rem;
  overflow-x: auto;
}
.pg-btn {
  padding: 0.2em 0.6em;
  font-size: 0.8rem;
  border: 1px solid var(--ochs-color-border, #d7dbe0);
  border-radius: 3px;
  background: #fff;
  cursor: pointer;
}
</style>
