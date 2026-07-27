<!--
  BaseField.vue — a label + error wrapper primitive (L1).

  A layout shell any input slots into, so labels/required-markers/error text render consistently
  across widgets. Presentational only; references --ochs-* tokens.
-->
<template>
  <div class="ochs-field" :class="{ 'ochs-field--error': !!error }">
    <label v-if="label" class="ochs-field__label" :for="forId">
      {{ label }}<span v-if="required" class="ochs-field__req" aria-hidden="true"> *</span>
    </label>
    <slot />
    <p v-if="error" :id="errorId || undefined" class="ochs-field__error" role="alert">
      {{ error }}
    </p>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    required?: boolean
    error?: string
    forId?: string
    errorId?: string
  }>(),
  { label: '', required: false, error: '', forId: '', errorId: '' },
)
</script>

<style scoped>
.ochs-field {
  display: flex;
  flex-direction: column;
  gap: var(--ochs-space-1);
  font: var(--ochs-font);
}
.ochs-field__label {
  font-weight: 600;
  font-size: var(--ochs-font-size-sm);
}
.ochs-field__req {
  color: var(--ochs-color-accent);
}
.ochs-field__error {
  margin: 0;
  font-size: var(--ochs-font-size-sm);
  color: var(--ochs-color-error);
}
</style>
