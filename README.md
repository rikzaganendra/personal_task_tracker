# Guilt-Free Tasks

> A todo app that doesn't make you feel bad.

[![CI](https://github.com/rikzaganendra/personal_task_tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/rikzaganendra/personal_task_tracker/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)](https://github.com/rikzaganendra/personal_task_tracker/releases)

**[Live Demo](https://rikzaganendra.github.io/personal_task_tracker/)** · **[Report a bug](https://github.com/rikzaganendra/personal_task_tracker/issues/new?template=bug_report.md)** · **[Request a feature](https://github.com/rikzaganendra/personal_task_tracker/issues/new?template=feature_request.md)**

![Screenshot](./docs/screenshot.png)

## Why this exists

Every todo app I've tried made me feel worse. Overdue tasks turn red. Broken streaks make opening the app unpleasant. Notifications about twelve unfinished tasks make me close the tab and pretend I forgot.

So I built the inverse:

- **No overdue.** Unfinished tasks move to tomorrow. No judgment, no red text.
- **No streaks.** Streaks are a slot machine dressed as motivation.
- **Undo for everything.** Deleted something? You have five seconds to change your mind.
- **Keyboard-first.** `N` to focus the input, `Ctrl+Z` / `Ctrl+Y` for undo/redo, `Esc` to dismiss.

This is not a todo app for people who like todo apps. It's one for people who need to do things and stop thinking about them.

## Features

- Add, complete, and delete tasks
- Undo/Redo with 50-step history (`Ctrl+Z` / `Ctrl+Y`)
- Undo toast — cancel a delete within 5 seconds
- Dark and light themes with smooth transitions, respects `prefers-color-scheme`
- **PWA** — installable and works offline
- Persistence via `localStorage`
- Zero runtime dependencies

## Stack

HTML5, CSS3, Vanilla JavaScript (ES2022+). No framework. `localStorage` for persistence. Vitest for tests. GitHub Actions for CI and Pages deploy.

## Technical decisions

**Vanilla JS over React.** Four pieces of state (tasks, history, filter, theme). React would add roughly 40KB for a component tree this app doesn't need.

**Snapshot-based undo over command pattern.** Tasks are small plain objects. Storing JSON snapshots is simpler than writing and testing inverse operations for each action. Memory cost for under 1,000 tasks is negligible.

**`localStorage` over IndexedDB.** Everything is text under 100KB. IndexedDB is overkill at this size, and its API is uglier to work with.

**Native HTML5 drag-and-drop over SortableJS.** _(planned — see [Unreleased](./CHANGELOG.md))_ SortableJS is 12KB for behavior that fits in about 50 lines of native code.

**No build step.** The app runs from source. This keeps contribution friction near zero and makes the codebase readable by anyone with a text editor.

## Known limits

- Undo history capped at 50 steps (memory bound)
- No export/import yet
- Single list only — no multiple projects
- No recurring tasks
- No drag-and-drop reorder yet

See [open issues](https://github.com/rikzaganendra/personal_task_tracker/issues) for the full list.

## Run locally

```bash
git clone git@github.com:rikzaganendra/personal_task_tracker.git
cd personal_task_tracker
npm install
npm run serve
```

Open <http://localhost:3000>.

Or open `index.html` directly in a browser.

## Tests

```bash
npm test          # run once
npm run test:watch  # watch mode
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Please also read our [Code of Conduct](./CODE_OF_CONDUCT.md).

## Security

See [SECURITY.md](./SECURITY.md) for how to report vulnerabilities.

## License

[MIT](./LICENSE) © rikzaganendra
