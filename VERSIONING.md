# Versioning

This project uses [Semantic Versioning](https://semver.org/): `MAJOR.MINOR.PATCH` (e.g. `v0.2.0`).

**Pre-1.0.** The public contract — exported components, their props/events, and the `--ochs-*`
design token names — is still settling through Phase 1/2 (see `README.md`'s roadmap) and no
external consumer depends on it yet. MINOR bumps may include breaking changes until `v1.0.0`,
which marks the contract stable enough for Phase 2 to build on.

- **MAJOR** (post-1.0) — breaking changes: a removed/renamed export, a changed required prop
  or emitted event signature, a renamed design token, a changed `_k`/decode contract.
- **MINOR** — new functionality, backwards compatible (a new widget, a new optional prop).
- **PATCH** — backwards-compatible bug fixes.

## Commit messages

PR titles and merge commits should use [Conventional Commits](https://www.conventionalcommits.org/):

- `fix: ...` — bumps PATCH
- `feat: ...` — bumps MINOR
- `feat!: ...` or a `BREAKING CHANGE:` footer — bumps MAJOR
- `chore:`, `docs:`, `test:`, `refactor:` — no version bump on their own

## Releasing

1. Confirm `main` is green (CI: lint · format:check · typecheck · test · build) and the PRs
   going into the release are merged.
2. Update `CHANGELOG.md` with a new version section listing the merged PRs since the last tag.
3. Bump the version and commit it to `main`:
   ```
   npm version patch|minor|major --no-git-tag-version
   git add package.json package-lock.json CHANGELOG.md
   git commit -m "chore(release): vX.Y.Z"
   git push origin main
   ```
4. Tag that commit and push the tag:
   ```
   git tag -a vX.Y.Z -m "vX.Y.Z"
   git push origin vX.Y.Z
   ```
5. Pushing the tag triggers `.github/workflows/publish.yml`, which re-runs the CI gates, checks
   the tag matches `package.json`'s version, and publishes to GitHub Packages.

## Baseline

`v0.1.0` marks the first tracked release — Phase 1 foundation (primitives + data layer + widget
catalogue), CI, the playground, and this publish pipeline. Pre-1.0 because the public contract
isn't yet exercised by an external consumer — Phase 2 (the strangler integration) hasn't started.
See the roadmap in `README.md`.
