# Contributing to Guilt-Free Tasks

Thanks for considering contributing. This project is small, intentional, and has opinions. Please read this guide before opening a PR.

## Code of Conduct

By participating, you agree to uphold our [Code of Conduct](./CODE_OF_CONDUCT.md).

## What we're looking for

- **Bug fixes** — always welcome. Open an issue first if you're not sure.
- **Small UX improvements** — welcome, but keep the "no judgment" spirit.
- **Accessibility improvements** — actively encouraged.
- **New features** — please open an issue to discuss before writing code. Small projects say no a lot.

## What we're _not_ looking for

- **Framework rewrites** (React, Vue, Svelte, etc.) — the no-framework constraint is intentional.
- **Build tools** (Webpack, Vite, etc.) — the project runs from source on purpose.
- **Backend integration** — this is a local-first app.
- **"More features" for the sake of it** — read the "Why this exists" section in the README.

## Development workflow

1. **Fork the repo** and clone your fork.
2. **Create a branch** from `main`:
   ```bash
   git switch -c feat/your-feature
   ```
   Branch naming convention: `feat/`, `fix/`, `refactor/`, `docs/`, `chore/`, `test/`, `ci/`.
3. **Write code.** Keep the existing style. No linter is currently configured, so please follow the conventions in the codebase.
4. **Add tests.** Any change to `src/store.js` needs a corresponding test in `src/store.test.js`.
5. **Run tests locally:**
   ```bash
   npm install
   npm test
   ```
6. **Commit** using [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat: add X`
   - `fix: correct Y`
   - `docs: update Z`
   - `refactor: simplify W`
   - `test: add coverage for V`
   - `chore: bump U`
   - `ci: update workflow`
7. **Push and open a PR** against `main`. Fill in the PR template.
8. **Wait for CI to pass** (`Test` check must be green) and address any review feedback.

## Commit message format

```text
<type>(<scope>): <description>

<optional body>

<optional footer(s)>
```

- **Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`
- **Scopes (optional):** `ui`, `store`, `ci`, `deps`, `a11y`

## Code style

- **Indentation:** 4 spaces (enforced by `.editorconfig`)
- **Quotes:** Single quotes (`'`) in JS, double quotes (`"`) in HTML
- **Semicolons:** Always use semicolons (`;`)
- **Naming:** `kebab-case` with BEM (`block__element--modifier`) for CSS classes, `camelCase` for JS variables/functions, and `UPPER_SNAKE_CASE` for constants
- **Comments:** Do not write comments that just restate the code; comments should explain _why_, not _what_

## Reporting bugs

Open an issue using the [bug report template](./.github/ISSUE_TEMPLATE/bug_report.md). Include your browser, OS, and clear reproduction steps.

## Suggesting features

Open an issue using the [feature request template](./.github/ISSUE_TEMPLATE/feature_request.md). Explain the _problem_ first, not just the solution.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
