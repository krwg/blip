# Contributing to BLIP

Thanks for helping improve BLIP. This project is **GPL-3.0** — your contributions will be under the same license.

## Stack (3.0.0 Rust)

BLIP desktop is **Tauri 2 + Rust + Vite/React/TypeScript** under [`ui/`](ui/). Electron has been removed from the development path (see [`docs/TAURI-MIGRATION.md`](docs/TAURI-MIGRATION.md)).

## Prerequisites

- **Node.js** ≥ 20 (see `.nvmrc`).
- **Rust** stable (for `ui/src-tauri`).
- **Windows** is the primary day-to-day target.

## Commit policy

- Author: **`krwg`** only.
- Never add `Co-authored-by: Cursor <cursoragent@cursor.com>` (or any Cursor / agent co-author trailer).
- Prefer small commits with a clear **why**; close GitHub issues with `Closes #N` in the commit body when done.

## GitHub Pages

The static landing page lives in **`docs/index.html`**. To publish:

1. Repo **Settings** → **Pages** → **Build and deployment** → source: **Deploy from a branch**.
2. Branch: **`main`**, folder: **`/docs`**, Save.
3. Site URL: `https://krwg.github.io/blip/`.

## Quick setup

```bash
git clone https://github.com/krwg/blip.git
cd blip/ui
npm ci
npm run tauri:dev
```

## Production build (Windows)

```bash
cd ui
npm ci
npm run tauri:build
```

Installers come from the Tauri bundler (`nsis` / `msi` — see `ui/src-tauri/tauri.conf.json`).

## CI

- Tauri/React/Rust check: [`.github/workflows/tauri.yml`](.github/workflows/tauri.yml) (Windows).

## TCP payloads

Chat and signalling use newline-delimited JSON on TCP port **42070**. Allowed `type` values for 3.0.0 are listed in [`docs/TAURI-MIGRATION.md`](docs/TAURI-MIGRATION.md) (no `group-*`, `seed-*`, etc.).

## Code style

- Match patterns in `ui/src` (React) and `ui/src-tauri/src` (Rust).
- Prefer small, focused PRs with a clear **what** and **why**.
- User-visible strings: update **EN + RU** in `ui/src/i18n.ts`.

## Pull requests

1. Fork → branch → push → open PR against `main`.
2. Ensure **CI is green**.
3. Describe behavior change and testing done.

## Security

Do **not** open public issues for sensitive vulnerabilities. See [SECURITY.md](SECURITY.md).

## Questions

Open a GitHub issue.
