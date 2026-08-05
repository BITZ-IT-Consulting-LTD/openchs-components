// vite.config.harness.ts — IIFE build for the legacy-page strangler harness.
//
// Produces dist/harness.iife.js (+ dist/harness.iife.css for scoped styles).
// Vue is bundled in — no module system or import map needed in the legacy page.
// Run with: npm run build:harness
//
// Do NOT replace vite.config.ts (the library ES build). These are two separate outputs:
//   dist/index.js         — published ES library (peer-dep Vue, tree-shakeable)
//   dist/harness.iife.js  — legacy-page script tag (Vue bundled, self-contained)

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

export default defineConfig({
  define: {
    // Vue uses process.env.NODE_ENV for dev warnings; define it so the IIFE
    // strips dev-only branches cleanly in production.
    'process.env.NODE_ENV': '"production"',
  },
  plugins: [vue()],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/harness.ts'),
      name: 'OpenchsComponents',
      fileName: () => 'harness.iife.js',
      formats: ['iife'],
    },
    outDir: 'dist',
    emptyOutDir: false, // keep the ES library output alongside this build
    cssCodeSplit: false,
  },
})
