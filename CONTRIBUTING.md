# Contributing to BLIP

Thanks for helping improve BLIP. This project is **GPL-3.0**.

## Stack

- **UI:** NestUI in [`renderer/`](renderer/) (served by Vite under Tauri)
- **Bridge:** [`ui/bridge/blip-bridge.js`](ui/bridge/blip-bridge.js) → `window.blip`
- **Backend:** Rust in [`ui/src-tauri/`](ui/src-tauri/)

## Prerequisites

- Node.js ≥ 20
- Rust stable + MSVC Build Tools (Windows)

## Commit policy

- Author: **`krwg`** only
- Never add `Co-authored-by: Cursor <cursoragent@cursor.com>`

## Dev

```bash
cd ui
npm ci
npm run tauri:dev
```

## Security

See [SECURITY.md](SECURITY.md).
