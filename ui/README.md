# BLIP UI — Tauri 2 + React + Rust

This is the **primary** BLIP desktop app for 3.0.0 Rust.

## Dev

```bash
npm ci
npm run tauri:dev
```

## Build (Windows NSIS/MSI)

```bash
npm run tauri:build
```

## Layout

| Path | Role |
|------|------|
| `src/` | React + TypeScript frontend |
| `src/api/blip.ts` | Typed Tauri invoke/listen API |
| `src-tauri/` | Rust backend (discovery, TCP mesh, config, files) |

See [`../docs/TAURI-MIGRATION.md`](../docs/TAURI-MIGRATION.md) for keep/cut matrix and TCP allowlist.
