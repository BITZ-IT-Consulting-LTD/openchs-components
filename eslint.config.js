import js from '@eslint/js'
import ts from 'typescript-eslint'
import vue from 'eslint-plugin-vue'
import prettier from 'eslint-config-prettier'
import globals from 'globals'

// Flat config. Order matters: `prettier` last so it switches off every stylistic rule the
// formatter already owns — ESLint here is about correctness, Prettier is about layout.
export default ts.config(
  { ignores: ['dist/**', 'dist-playground/**', 'node_modules/**', 'coverage/**'] },

  js.configs.recommended,
  ...ts.configs.recommended,
  ...vue.configs['flat/recommended'],

  {
    // The library ships to the browser: DOM types (Event, HTMLInputElement, console) are ambient,
    // not undefined globals.
    languageOptions: {
      globals: { ...globals.browser },
    },
  },

  {
    // `.vue` SFCs are parsed by vue-eslint-parser, which hands <script lang="ts"> to the TS parser.
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: ts.parser },
    },
  },

  {
    rules: {
      // Library components are registered by the consumer, so single-word names (Dropdown,
      // Textarea) are the intended public API — that's the naming the blueprint specifies.
      'vue/multi-word-component-names': 'off',
      // Deliberate escape hatch, but it must be explicit.
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },

  {
    files: ['eslint.config.js', 'vite.config.ts', 'vitest.config.ts'],
    languageOptions: {
      globals: { ...globals.node },
    },
  },

  prettier,
)
