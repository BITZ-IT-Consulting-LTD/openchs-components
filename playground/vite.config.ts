import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Dev-only config for the playground app. Kept separate from the root vite.config.ts because
// that one is a LIBRARY build (build.lib, externalised vue, dts emit) and can't also serve a page.
//
// The playground imports `../src` directly rather than the built package, so a source edit is
// visible on save with no rebuild step.
export default defineConfig({
  root: __dirname,
  plugins: [vue()],
  server: { port: 5173, open: false },
  build: { outDir: '../dist-playground', emptyOutDir: true },
})
