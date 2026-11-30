# Changelog

All notable changes to this project are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning: [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Planned

- Drag-and-drop reorder
- Export/import JSON
- Keyboard shortcut help modal (`?`)

## [0.1.1] - 2026-11-30

### Fixed

- Undo button no longer persists in the DOM — toast is injected dynamically
- Toast auto-dismiss no longer overlaps with a new toast

### Changed

- Redesigned toast: pill-shaped, progress bar, spring animation
- Custom round checkbox with check-in animation
- Delete button: SVG trash icon, slides in on hover
- Task items are now cards with hover lift
- Empty state has an illustration
- All interactive elements have `active: scale()` feedback
- Improved focus rings for accessibility

## [0.1.0] - 2026-11-28

### Added

- Add, complete, delete tasks
- Undo/Redo with 50-step history (`Ctrl+Z` / `Ctrl+Y`)
- Undo toast for delete (5s window)
- Dark/light theme with `prefers-color-scheme` support
- PWA: installable, offline-ready
- Extract state logic to `src/store.js`
- Vitest test suite + GitHub Actions CI
- MIT License
- Project scaffolding: `.editorconfig`, `.gitattributes`, `.nvmrc`

[Unreleased]: https://github.com/rikzaganendra/personal_task_tracker/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/rikzaganendra/personal_task_tracker/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/rikzaganendra/personal_task_tracker/releases/tag/v0.1.0
