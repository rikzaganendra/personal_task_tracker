# Changelog

All notable changes to this project are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning: [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Planned

- Drag-and-drop reorder
- Export/import JSON
- Keyboard shortcut help modal (`?`)

## [2.0.0] - 2026-12-02

### Added

- **Zen Mode:** Distraction-free single-task view.
- **Keyboard Navigation:** `J/K` to navigate, `Space` to toggle, `Esc` to exit.
- **Data Ownership:** Export and Import tasks via JSON file.
- **Backlog System:** Move tasks between Today and Backlog.
- **Guilt-Free Logic:** 3-task limit per day and daily auto-reset.
- **Things 3 Design System:** Minimalist typography, circular spring checkboxes, and calm spacing.

### Changed

- Refactored codebase into `src/core`, `src/ui`, and `src/utils`.
- Complete UI overhaul for "Serene Productivity".

## [1.0.1] - 2026-11-30

### Fixed

- Undo button no longer persists in the DOM — toast is now injected dynamically
- Toast auto-dismiss animation no longer overlaps with a new toast
- Theme toggle icon no longer flashes on first paint

### Changed

- Redesigned toast: pill-shaped, progress bar, spring animation
- Redesigned checkbox: custom round style with check-in animation
- Redesigned delete button: SVG trash icon, slides in on hover
- Task items are now cards with hover lift
- Empty state now has an illustration
- All interactive elements have `active: scale()` feedback
- Improved focus rings for accessibility

## [1.0.0] - 2026-11-28

### Added

- Add, complete, and delete tasks
- Undo/Redo with 50-step history (`Ctrl+Z` / `Ctrl+Y`)
- Undo toast for delete (5s window)
- Dark/light theme with `prefers-color-scheme` support
- PWA: installable, offline-ready
- Extract state logic to `src/store.js` (testable)
- Vitest test suite
- GitHub Actions CI
- MIT License
- Project scaffolding: `.editorconfig`, `.gitattributes`, `.nvmrc`

[Unreleased]: https://github.com/rikzaganendra/personal_task_tracker/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/rikzaganendra/personal_task_tracker/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/rikzaganendra/personal_task_tracker/releases/tag/v1.0.0
