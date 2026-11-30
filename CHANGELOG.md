# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Drag-and-drop reorder
- Export / import JSON
- Keyboard shortcut help modal (`?`)

## [0.1.0] - 2026-11-28

### Added

- Add, complete, and delete tasks
- Undo/Redo with 50-step history (`Ctrl+Z` / `Ctrl+Y`)
- Undo toast for delete (5s window)
- Dark/light theme with `prefers-color-scheme` support
- Extract state logic to `src/store.js` (testable)
- Vitest test suite
- GitHub Actions CI
- MIT License
- Project scaffolding: `.editorconfig`, `.gitattributes`, `.nvmrc`

[Unreleased]: https://github.com/rikzaganendra/personal_task_tracker/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/rikzaganendra/personal_task_tracker/releases/tag/v0.1.0
