# Contributing to `@bitz-it-consulting-ltd/components`

Everything you need to make your first change without waiting for a meeting. If something here is
wrong or missing, fixing it is a valid PR.

---

## 1. Get it running (5 minutes)

```bash
git clone https://github.com/BITZ-IT-Consulting-LTD/openchs-components.git
cd openchs-components
npm install
npm run dev          # → http://localhost:5173
```

You should see the **playground**: every widget in the library, live, with the value each one emits
shown beside it. No backend, session or VPN required — `playground/mockApi.ts` fakes the OpenCHS API.

Node 22 (what CI uses). Then read, in this order:

1. The running playground, next to `playground/App.vue` — that file is the whole public surface.
2. `src/data/decode.ts` — the one place the OpenCHS `_k` envelope is understood.
3. `src/widgets/Dropdown.vue` — the reference implementation of the two-tier contract.

---

## 2. The two rules that shape everything

Both come from the architecture decisions agreed with Kimani (see `CHS/FRONTEND_BLUEPRINT.md`).
Nearly every review comment traces back to one of them.

### Rule 1 — Components are generic and parameter-driven

One `Dropdown` configured by props. **Not** `genderDropdown`, `caseStatusDropdown`,
`counsellorDropdown`. If you're about to create a component whose name contains a business concept,
you almost certainly want an existing component with different props.

The test: _could a Ugandan deployment with different categories use this unchanged?_ If not, the
deployment-specific part belongs in props or config, not in the component.

### Rule 2 — Zero data JS in the application layer

A data component takes a `url` and fetches, decodes and renders **internally**. The application
places a tag and binds `v-model`. It never writes a loader function, an option mapper, or a fetch
call.

```vue
<!-- yes -->
<Dropdown url="/api/?u=subcategories" :root-id="SEX_ROOT_ID" label="Sex" v-model="rec.sex" />

<!-- no — the app is now doing the library's job -->
<Dropdown :options="sexOptions" label="Sex" v-model="rec.sex" />
<script setup>
const sexOptions = ref([])
onMounted(async () => {
  sexOptions.value = (await fetchCategories(SEX_ROOT_ID)).map(toOption)
})
</script>
```

---

## 3. The layers — where does my code go?

| Layer              | Directory          | What lives there                                                                                              | Knows about the API?                      |
| ------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **L1 primitives**  | `src/primitives/`  | Dumb, presentational. Props in, events out. `BaseSelect`, `BaseField`, `BaseInput`, `BaseDate`, `BaseOptions` | **No** — never                            |
| **L2 data**        | `src/data/`        | `decode` (the `_k` adapter), `apiClient`, `categoryOptions`, `config`, `useResource`                          | **Yes** — this is the only layer that may |
| **L3 widgets**     | `src/widgets/`     | The public API. A url-aware container wrapping an L1 primitive                                                | Via L2 only                               |
| **L4 form-engine** | `src/form-engine/` | Phase 3 — schema → form. Placeholder today                                                                    | Via L2 only                               |
| **Telephony**      | `src/telephony/`   | Phase 4 — placeholder today                                                                                   | Separate entry point                      |

**The two-tier contract:** every widget is a thin container over a dumb primitive. The primitive
stays trivially testable because it has no network; the container holds all the OpenCHS knowledge.
`Dropdown.vue` wrapping `BaseSelect.vue` is the pattern to copy.

Being OpenCHS-coupled is **deliberate**, not a compromise — knowing the response envelope is what
makes these _OpenCHS_ components rather than a generic UI kit. Don't try to abstract it away.

---

## 4. Adding a widget

1. **Check the primitive exists.** If your widget needs a new kind of dumb control, add that to
   `src/primitives/` first, with its own tests. If an existing primitive nearly fits, extend it
   rather than forking it.
2. **Declare props in `src/widgets/types.ts`**, not inline in the SFC. A widget's typed props
   **are** its parameter contract — Phase 3's form-engine maps schema fields onto exactly these
   interfaces, so a prop declared somewhere else is invisible to it.
3. **Write the widget** in `src/widgets/`, wrapping the primitive. If it has a data mode, take a
   `url` (+ `root-id`) and go through `src/data/`. Never call `fetch` directly.
4. **Export it** from `src/widgets/index.ts` and `src/index.ts` (component _and_ its props type).
5. **Test it** in `tests/` — at minimum: renders, emits `update:modelValue` on interaction,
   respects `disabled`, and for data mode, that it loads through a mocked transport
   (`setClient`) rather than the network.
6. **Add it to the playground** in `playground/App.vue`. A widget nobody can see doesn't exist.

---

## 5. Branching, commits, PRs

**Branch** off `main`: `feat/…`, `fix/…`, `chore/…`, `ci/…`, `docs/…`.

**Commits** use Conventional Commits — `feat(widgets): add SubformList`. Explain _why_ in the body
if the change isn't self-evident; the diff already shows the _what_.

**PRs** are how work lands — no direct pushes to `main`. Link the issue with `Closes #NN`. The PR
template's checklist is the Definition of Done. Keep them small: one issue, one PR.

**Review:** at least one other engineer. Architecture-shaped changes (a new layer, a change to the
`_k` decoding, a new public export) also want Kimani's eyes.

---

## 6. Definition of Done

From `openchs-restructure/project/WORKFLOW.md` §5. CI enforces the first line automatically:

- [ ] `npm run lint` · `typecheck` · `test` · `build` green
- [ ] New behaviour has tests
- [ ] Docs updated if a contract or public API changed
- [ ] New widget appears in the playground
- [ ] Reviewed and merged; the board item moved to Done with its PR linked

---

## 7. Where the work is tracked

Issues and the sprint board live in the **`openchs-restructure`** repo, not this one:

- Board: [OpenCHS Restructure (Project #6)](https://github.com/orgs/BITZ-IT-Consulting-LTD/projects/6)
- Process: `openchs-restructure/project/WORKFLOW.md` — hierarchy, fields, cadence, ceremonies
- Backlog as code: `openchs-restructure/project/backlog.json` (edit, then run `seed.py`)

Pick up a task from the current iteration, assign yourself, move it to **In Progress** before you
start, and open a PR when the gates are green.

---

## 8. Design context

Read when you need the _why_ behind a decision — all in the `CHS/` workspace:

| Document                                 | Answers                                          |
| ---------------------------------------- | ------------------------------------------------ |
| `FRONTEND_BLUEPRINT.md`                  | The architecture and phasing — start here        |
| `samples/REAL_API_RESPONSE_REFERENCE.md` | What the API actually returns; the `_k` envelope |
| `DYNAMIC_FORM_ENGINE_DESIGN.md`          | Where Phase 3 is heading                         |
| `REPO_STRUCTURE_REVISED.md`              | How this library fits the 3-layer restructure    |

### The `_k` envelope in one paragraph

An OpenCHS response gives you rows as **flat string arrays** plus a companion `<resource>_k` map of
`field → [index, key, filterEcho, label, format]`. `index` is the slot in the row array; `format`
encodes the type (`:d:dmy:…` dates, `::yesno:` booleans, `::role:` enums); slot 2 **echoes the
filter applied to that field on the current request** — it is not a flag. `src/data/decode.ts` is
the single place that understands this, and it should stay that way: everything else works with
decoded records.
