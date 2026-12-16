# BLIP 3.0.0 Rust — migration map

Milestone: [3.0.0 Rust](https://github.com/krwg/blip/milestone/4)  
Stack: **Tauri 2 + Rust + Vite/React/TypeScript** (Electron removed at cutover).  
Wire-compat with Electron BLIP: **no**.

## Keep / cut matrix

| Area | 3.0.0 Rust | Notes |
|------|------------|-------|
| UDP + mDNS discovery | Keep | Ports default UDP `42069`, TCP `42070` |
| Peer list / BLIP ID 1–64 | Keep | Soft product limit |
| Mesh identity / trust / block | Keep | No MESH+ license |
| 1:1 chat | Keep | Text, receipts, reactions, typing, images, search, export |
| 1:1 calls + screen share | Keep | WebRTC in webview; SDP/ICE over TCP |
| Chunked file transfer 1:1 | Keep | Disk-backed receive |
| Settings panels | Keep | Strip cut-feature toggles |
| Tray / shortcuts / notify / autostart / single-instance / updater | Keep | Tauri plugins |
| Ex-MESH+ appearance content | Keep (free) | `ember`/`rift`, `wire`/`static`, `beacon`/`chime`, theme editor, profile GIF, themed export, icon variants |
| BEACON / Маяк | **Cut** | All `beacon-*`, seed UDP, `.blip` seeds |
| Signal Corps / Projects | **Cut** | `projects-*`, `mesh-proj-*` |
| Groups (all) | **Cut** | Chat, community, voice channels, group-call |
| MESH+ subscription | **Cut** | License, gates UI, badge, activate |
| Overlay | **Cut** | Overlay window + IPC |
| SteamLAN | **Cut** | Deferred beyond 3.0.0 |

## Settings inventory (3.0.0)

Profile · Privacy · Appearance · Network · Shortcuts · Call · Transfer · Sound · Notifications · Language · System · About · Developer  
**Removed from settings:** MESH+, Beacon, Projects toggles, SteamLAN, Overlay controls.

## TCP message allowlist (3.0.0)

Allowed `type` values:

- `mesh-handshake`, `mesh-handshake-ack`
- `message`, `receipt`, `reaction`, `typing`
- `ping`, `pong`
- `call-offer`, `call-answer`, `call-candidate`, `call-reject`, `call-hangup`, `call-state`, `call-renegotiate`, `call-renegotiate-answer`
- `file-offer`, `file-chunk`, `file-done`, `file-abort`
- `clipboard-push` (optional LAN clipboard)
- `avatar-offer` / profile GIF sync (if implemented)

**Forbidden (cut):** `seed-*`, `group-*`, `group-call-*`, `voice-ch-*`, `mesh-proj-*`, SteamLAN tunnel types.

Framing: `\n`-delimited JSON (same product shape; crypto may be simplified vs Electron proto 2).

## Layout after scaffold

| Path | Role |
|------|------|
| `ui/` | Vite + React + TS frontend |
| `ui/src-tauri/` | Tauri 2 Rust backend |
| `docs/TAURI-MIGRATION.md` | This map |
| Electron `main/`, builder scripts | **Removed (runtime cutover)** |
| `renderer/` + `shared/` | **Restored as UI source of truth to port into React** |

## Cutover reality check

P12 removed the **Electron runtime** (`main/`, preload, electron-builder). That was correct for leaving Electron.

It was **wrong** to treat the thin `ui/src/App.tsx` scaffold as the product UI. The real NestUI lives in **`renderer/`** (vanilla JS/CSS). Target work:

1. Keep `renderer/` + `shared/` in-tree as the reference implementation.
2. Port screens/styles/i18n from `renderer/` into `ui/src` (React), wiring the same flows through Rust/`blip` API.
3. Do **not** invent a parallel minimal app — migrate feature-by-feature.

## Electron runtime paths removed

- `main/` (Electron main process) — **removed**
- `preload.cjs`, `electron-builder.yml`, `scripts/*` Electron pack/dev helpers — **removed**
- Root Electron deps — thin root `package.json` → `ui/` + Cargo
- `renderer/` / `shared/` — **kept** (UI to port; not deleted going forward)

## Architecture (target)

```
React (main + call windows)
    │  invoke / listen
Rust commands + AppState
    ├── discovery (UDP/mDNS)
    ├── tcp mesh (framing, handshake, chat/call/file)
    ├── config / trust
    ├── files / avatar / gif
    └── tray / shortcuts / notify / updater
```

WebRTC media stays in the webview; signalling rides Rust TCP.

## Commit policy

- Author: `krwg` only
- Never add `Co-authored-by: Cursor <cursoragent@cursor.com>`
- Work branch: `tauri/3.0.0-rust` → PR into `main` (thin MVP cutover may land on `main` directly)

## Shipped building blocks (fast path)

| Item | Status |
|------|--------|
| Tauri 2 + Vite React TS under `ui/` | Done (#164) |
| Windows CI `tauri.yml` (tsc + cargo check) | Done (#165) |
| Commit policy documented here + CONTRIBUTING | Done (#166) |
| `blip-config.json` in app data | Done (#178) |
| Nav: Peers / Chat / Settings only | Done (#183) |
| Typed `ui/src/api/blip.ts` (replaces `window.blip`) | Done (#184) |
| TCP line framing | Done (#174) |
| UDP + mDNS discovery | Done (#172, #173) |

Daily dev: `cd ui && npm ci && npm run tauri:dev`
