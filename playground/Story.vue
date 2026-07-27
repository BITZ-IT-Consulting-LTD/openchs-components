<!--
  Story.vue — the playground's one layout component: a titled panel showing a live widget on the
  left and the value it currently emits on the right.

  Seeing the emitted v-model next to the control is the whole point: a widget's props + emitted
  value ARE its contract with the form-engine (decision #14), so that's what a dev needs to see.
-->
<template>
  <section class="story">
    <header>
      <h3>{{ title }}</h3>
      <p v-if="note">{{ note }}</p>
    </header>
    <div class="body">
      <div class="demo"><slot /></div>
      <pre class="value" aria-label="emitted value">{{ formatted }}</pre>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  title: string
  note?: string
  value?: unknown
}>()

const formatted = computed(() => JSON.stringify(props.value ?? null, null, 2))
</script>

<style scoped>
.story {
  border: 1px solid var(--ochs-color-border, #d7dbe0);
  border-radius: var(--ochs-radius-md, 6px);
  background: #fff;
  margin-bottom: 1.25rem;
  overflow: hidden;
}
header {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--ochs-color-border, #d7dbe0);
  background: #f7f8fa;
}
h3 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
}
header p {
  margin: 0.25rem 0 0;
  font-size: 0.8rem;
  color: #5b6470;
}
.body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 18rem);
  gap: 1rem;
  padding: 1rem;
}
@media (max-width: 720px) {
  .body {
    grid-template-columns: 1fr;
  }
}
.demo {
  min-width: 0;
}
.value {
  margin: 0;
  padding: 0.6rem 0.75rem;
  background: #1f2530;
  color: #d7e3f4;
  border-radius: 4px;
  font-size: 0.78rem;
  line-height: 1.5;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
