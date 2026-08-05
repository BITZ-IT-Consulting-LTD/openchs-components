# Legacy-page integration harness

This document describes how to mount a library widget as a Vue island inside the existing OpenCHS PHP/vanilla-JS frontend. It is the Phase-2 strangler beachhead — the minimum wiring needed to prove one widget renders, fetches, and passes auth inside the legacy shell.

## Overview

The legacy app has no module bundler. Every JS file is PHP-included into one `<script>` block. To mount Vue components alongside it we use a **self-contained IIFE bundle** (`harness.iife.js`) that:

- bundles Vue and the component library into one file
- exposes `window.OpenchsComponents` with two calls: `setSession` and `mountDataTable`
- reads the `Session-Id` the legacy login already produces
- needs only two `<link>` tags and one `<script>` tag added to `index.php`

No changes to the existing JS build pipeline, no webpack, no importmap.

## Step 1 — build the harness bundle

```bash
# in openchs-components/
npm run build:harness
```

Outputs:

- `dist/harness.iife.js` — the self-contained script (~200 KB, Vue included)
- `dist/harness.iife.css` — scoped component styles (if any)

Copy both files and `dist/tokens.css` to a static directory the PHP app can serve, e.g.:

```
helpline/lib/openchs/harness.iife.js
helpline/lib/openchs/harness.iife.css
helpline/lib/openchs/tokens.css
```

## Step 2 — add three tags to `index.php`

Add these lines immediately before `</head>` (after the existing `<script src="sip…">` tag):

```html
<!-- OpenCHS component library — harness bundle -->
<link rel="stylesheet" href="/helpline/lib/openchs/tokens.css" />
<link rel="stylesheet" href="/helpline/lib/openchs/harness.iife.css" />
<script src="/helpline/lib/openchs/harness.iife.js"></script>
```

`tokens.css` loads the `--ochs-*` design tokens into `:root`.
`harness.iife.js` sets `window.OpenchsComponents`.

## Step 3 — add a mount point to the Users screen

In `app/user.js`, find the `user_list` template definition and add a container div
where the Vue DataTable should render. The simplest approach is to add it just after
the template closes, so it appears below the legacy list header / controls:

```js
// At the end of app/user.js — harness mount point
te['user_list_ochs'] = { div: ['', 'id=ochs-users-list'] }
```

Then reference it inside the `user_list` template tree where the table body would go,
or add it as a sibling element rendered after the legacy controls.

Alternatively, add a plain `<div>` directly below `<div id='vv'></div>` in `index.php`
for a quicker first proof (outside the te[] DSL entirely):

```html
<div id="ochs-users-list" style="margin:1rem"></div>
```

## Step 4 — wire the session and mount

In `app/user.js`, add a mount call that fires when the Users tab is activated. The
legacy app stores the session as `ss[0][0]` after login. Hook into the existing
tab-switch mechanism or call this directly from the browser console first to prove it:

```js
// Proof-of-concept: run in the browser console after logging in
OpenchsComponents.setSession(ss[0][0])
OpenchsComponents.mountDataTable('#ochs-users-list', {
  url: '/helpline/api/?u=users',
  resource: 'users',
})
```

For a wired version, add this to the end of `app/user.js`:

```js
// Harness — mount when the Users tab is shown.
// The legacy _tab / _nav handlers re-render #vv; this call should go wherever
// the users screen is first drawn (search for "user_main" or "user_list" in app.js).
if (typeof OpenchsComponents !== 'undefined') {
  window._ochs_mount_users = function () {
    OpenchsComponents.setSession(ss && ss[0] ? ss[0][0] : null)
    OpenchsComponents.mountDataTable('#ochs-users-list', {
      url: '/helpline/api/?u=users',
      resource: 'users',
    })
  }
}
```

Then call `window._ochs_mount_users()` from the point in `app.js` where the Users
tab content is rendered.

## What passing looks like

The harness is proven when all three of the following are true in the browser:

1. **Renders** — the `DataTable` appears inside `#ochs-users-list` with column headers
   derived from the `users_k` schema (no `[object Object]`, no blank table).
2. **Fetches** — the Network tab shows a GET to `/helpline/api/?u=users` with a
   `Session-Id` request header containing the active session token.
3. **Styles** — `--ochs-*` CSS custom properties resolve (inspect any `.ochs-tbl__th`
   and confirm `padding` comes from `var(--ochs-space-2)`, not a browser default).

Once these three pass, the beachhead is established and #16 (convert Users list) can
start in earnest.

## Teardown

```js
OpenchsComponents.unmountAll() // removes all Vue islands cleanly
```

Call this on logout or whenever you need to remove the harness.

## Known limitations of the harness (not blockers for the proof)

- `DataTable` is read-only — rows are not clickable yet. Row-click emit is tracked in
  issue #52 and is required before #16 can close.
- No pagination — `DataTable` loads one page. Confirm whether the `users` endpoint
  paginates in practice before starting #16.
- The harness bundle includes Vue (~100 KB gzipped). For production, the ES library
  build (`dist/index.js`) with an importmap is lighter — but that is a Phase-2 concern,
  not a harness concern.
