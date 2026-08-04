# Changelog

All notable changes to this project are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning follows
[SemVer](https://semver.org/) — see [VERSIONING.md](VERSIONING.md) for the release process.

## [Unreleased]

### Added

- `publishConfig` + `.github/workflows/publish.yml` — tag-triggered publish to GitHub Packages.

### Changed

- Package renamed from `@openchs/components` to `@bitz-it-consulting-ltd/components` — GitHub
  Packages requires the npm scope to match the GitHub org, and no separate `openchs` org exists.

## [0.1.0] - 2026-08-04

Baseline release — Phase 1 foundation: L1 primitives (`BaseSelect`, `BaseField`, `tokens.css`),
L2 data layer (`decode`, `apiClient`, `categoryOptions`, `config`, `useResource`), L3 widgets
(`Dropdown`, `HierarchicalSelect`). Marks the point CI (lint/format/typecheck/test/build), the
playground, and CONTRIBUTING.md all exist. Pre-1.0 — see VERSIONING.md.

[Unreleased]: https://github.com/BITZ-IT-Consulting-LTD/openchs-components/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/BITZ-IT-Consulting-LTD/openchs-components/releases/tag/v0.1.0
