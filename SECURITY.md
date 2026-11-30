# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

**Please do not open a public issue for security vulnerabilities.**

If you discover a security issue, please email **rikzaganendra@gmail.com** with:

- A description of the vulnerability
- Steps to reproduce
- Potential impact
- Any suggested fix (optional)

You can expect:

- An acknowledgment within 72 hours
- An estimated timeline for a fix
- Credit in the release notes (if you want it)

## Scope

This project is a client-side-only web app. No backend, no user data leaves the browser. The primary attack surfaces are:

- **Stored XSS** via `localStorage` — task text is rendered with `textContent`, never `innerHTML`. If you find a path where user input reaches `innerHTML`, that's a vulnerability.
- **Service worker cache poisoning** — the SW caches static assets only.
- **Dependency vulnerabilities** — tracked by Dependabot. Dev dependencies only (`vitest`, `serve`).

Out of scope:

- Denial of service via huge `localStorage` payloads (browser-imposed limits apply)
- Social engineering
- Issues in the user's browser or OS

## Disclosure Policy

We follow coordinated disclosure. Once a fix is merged, we will:

1. Publish a GitHub Security Advisory
2. Release a patched version
3. Credit the reporter (unless they prefer anonymity)
