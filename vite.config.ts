/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import { resolve } from 'node:path'

// Library build: a single ES entry (`index`). The `form-engine` and `telephony`
// subpath entries are added in Phase 3/4 once those layers contain real code.
export default defineConfig({
  plugins: [
    vue(),
    dts({ include: ['src'], exclude: ['**/*.spec.ts'] }),
  ],
  build: {
    cssCodeSplit: false,
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'OpenchsComponents',
      fileName: () => 'index.js',
      formats: ['es'],
    },
    rollupOptions: {
      external: ['vue'],
      output: { globals: { vue: 'Vue' } },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.spec.ts'],
  },
})
