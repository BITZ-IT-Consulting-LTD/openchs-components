# @bitz-it-consulting-ltd/components

A generic, parameter-driven **Vue 3 component library** for OpenCHS. Data components take a **`url`**
and fetch + decode the OpenCHS `_k` response envelope **internally**, so the application layer writes
**zero data JS** — it just places a tag and passes params.

> **Status: foundation (Phase 1).** Primitives + data layer + the first widgets are here and verified
> (typecheck + tests + build). The dynamic-form-engine (Phase 3) and telephony/cti (Phase 4) layers are
> designed but not built — see the blueprint. This library is **Layer 1** of the OpenCHS restructure.

## Design in one breath

- **Library, not an app.** Generic components configured by props (one `Dropdown`, not `genderDropdown`).
- **Widget-first.** The widgets and their typed prop contracts come first; the form-engine (later) maps a
  schema onto them — never the reverse.
- **Two-tier components.** Each data component is a dumb presentational **primitive** (no network,
  unit-testable) wrapped by a **url-aware container**. You get the zero-JS `url` ergonomics _and_ testability.
- **One decode adapter.** `decode()` is the only place the `_k`/`_ctx` envelope is understood. Everything
  binds by field name, never by array index.
- **Design tokens.** Components reference only `--ochs-*` CSS variables; a client variant rebrands by
  overriding the token file — no CSS framework baked in.

## Layout

```
src/
├── primitives/   L1  BaseSelect, BaseField, tokens.css      (dumb, network-free)
├── data/         L2  decode · apiClient · categoryOptions · config · useResource
├── widgets/      L3  Dropdown, HierarchicalSelect           (url-aware, OpenCHS-aware)
├── form-engine/  L4  PHASE 3 placeholder
└── telephony/        PHASE 4 placeholder
```

Dependencies flow downward only (L4→L3→L2→L1); `telephony` is imported by the app, never by widgets.

## Installing

This package is **private** and published to **GitHub Packages**, not the public npm registry.
Consumers need a GitHub [personal access token](https://github.com/settings/tokens) with the
`read:packages` scope (classic PAT, or a fine-grained PAT with read access to packages in this org).

Add to the consuming project's `.npmrc` (or `~/.npmrc` for a machine-wide login):

```
@bitz-it-consulting-ltd:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

Then, with `GITHUB_PACKAGES_TOKEN` set in the environment:

```bash
npm install @bitz-it-consulting-ltd/components
```

## Usage (sketch)

```ts
// app root — configure once
import { provideOpenchsConfig, setSession } from '@bitz-it-consulting-ltd/components'
import '@bitz-it-consulting-ltd/components/styles'

setSession(mySessionId)
provideOpenchsConfig({ baseUrl: '/api', categoryRoots: { SEX_ROOT_ID: '123' } })
```

```vue
<!-- app layer — no data JS, just the tag -->
<script setup>
import { Dropdown, HierarchicalSelect } from '@bitz-it-consulting-ltd/components'
</script>

<template>
  <Dropdown url="/api/?u=subcategories" :root-id="123" label="Sex" v-model="rec.sex_id" />
  <HierarchicalSelect
    url="/api/?u=subcategories"
    :root-id="456"
    label="Location"
    v-model="rec.location_id"
  />
</template>
```

## Scripts

```bash
npm install
npm run dev           # the playground — every widget, live, at http://localhost:5173
npm run lint          # eslint (correctness)
npm run format        # prettier --write (layout)
npm run typecheck     # vue-tsc --noEmit
npm test              # vitest run
npm run build         # vite library build (ES) + emits dist/tokens.css
```

`lint` · `typecheck` · `test` · `build` are the four gates CI runs on every PR — run them locally
before you push.

## Playground

`npm run dev` serves `playground/` — every widget in the catalogue, interactive, next to the value
it emits through `v-model`. **Start here.** It needs no backend, no session and no VPN: a mock
OpenCHS API (`playground/mockApi.ts`) serves the real `_k` envelope, so data-mode widgets work
offline and that file doubles as a readable spec of the response format.

The playground imports `../src` directly, so an edit to a component is visible on save.

## Stack

Vue 3 · Vite (library mode) · TypeScript · Vitest + @vue/test-utils.

## Roadmap

1. **Phase 1** — primitives + data layer + widget catalogue _(this foundation; ongoing)_.
2. **Phase 2** — strangler integration: convert one resource (reporters/clients) and verify parity.
3. **Phase 3** — the dynamic-form-engine (`@bitz-it-consulting-ltd/components/form-engine`).
4. **Phase 4** — telephony/cti against the gateway feed (`@bitz-it-consulting-ltd/components/telephony`).

See `CHS/FRONTEND_BLUEPRINT.md` for the full architecture and rationale.

## License

MIT © BITZ IT Consulting Ltd
