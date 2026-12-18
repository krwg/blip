<div align="center">

# BLIP

**P2P messenger for local networks.** No cloud, no servers, no accounts.  
Text, voice and video between machines on the same LAN or VPN. Pick an ID from 1 to 64, open BLIP on two machines, and they find each other.

*You're on the grid. You're the signal.*

[![Release](https://img.shields.io/github/v/release/krwg/blip?style=for-the-badge&labelColor=0a0a0a&color=00ffc8)](https://github.com/krwg/blip/releases)
[![Downloads](https://img.shields.io/github/downloads/krwg/blip/total?style=for-the-badge&labelColor=0a0a0a&color=00ffc8&logo=github)](https://github.com/krwg/blip/releases)
[![License](https://img.shields.io/badge/License-MIT-00ffc8?style=for-the-badge&labelColor=0a0a0a)](LICENSE)
[![P2P](https://img.shields.io/badge/P2P-LAN%20%2F%20VPN-00ffc8?style=for-the-badge&labelColor=0a0a0a)]()
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%2012%2B%20%7C%20Linux-0078D6?style=for-the-badge&labelColor=0a0a0a)]()

[Русский](README.ru.md) · [Site](https://krwg.github.io/blip/) · [Issues](https://github.com/krwg/blip/issues) · [Releases](https://github.com/krwg/blip/releases)

</div>

**Rust rewrite.** The next major line is codenamed **Rust**: the desktop shell and mesh stack are being rewritten on **Tauri 2 + Rust** (NestUI stays in the webview). **[3.0.0-beta.1](https://github.com/krwg/blip/releases/tag/v3.0.0-beta.1)** is an open **test** build — not a public “finished” 3.0 product yet; try it if you want early access and can live with gaps. The latest **stable** release remains **[2.0.3 “Morse”](https://github.com/krwg/blip/releases/tag/v2.0.3)** (Electron): that is what you should install for day-to-day use.

## Why BLIP

Most messengers need an account and a server somewhere. That is a poor fit when you want to talk to the person at the next desk, to friends on a Hamachi or Radmin VPN network, or when the LAN is up and the internet is not.

BLIP skips the server. Your identity is a number from 1 to 64. Peers find each other on the network itself, and messages go straight from one machine to the other.

## Features

What BLIP is built for (stable **2.0.3** unless noted). Paid tiers and subscription gates are gone — core mesh tools are free.

| Feature | Description |
|---------|-------------|
| **BLIP ID** | Pick a number on the **8×8** grid (1–64); conflicts checked over TCP |
| **Discovery** | UDP `42069` + mDNS fallback — peers appear without a directory server |
| **Chat** | TCP messages, receipts (✓/✓✓), reactions, edit/pin, LAN images, linkify, emoji picker, **Ctrl+F** search, export, typing, unread |
| **Groups** | Group chat, custom name & avatar, **voice channels** in the community view (host star relay); LAN avatar sync |
| **Favorites** | Star peers locally; sorted first on Peers and Chat |
| **Presence** | Online / Away / Busy (+ custom status line on the LAN) |
| **Calls** | Separate **1:1** and **group** call windows; WebRTC voice/video on the LAN |
| **Screen share** | Capture + theater layout, fullscreen (**F**), stream quality in Settings |
| **Mesh Pulse** | Live LAN heartbeat — auto ping, latency under each peer |
| **Trust & block** | First-chat confirm; local block list; **Settings → Privacy** |
| **Avatars** | 8×8 auto-generated from BLIP ID; custom upload; regenerate in Settings |
| **Themes / NestUI** | Pixel and Nest skins; light/dark; sound packs; DND mutes UI sounds |
| **Files** | P2P send in chat (chunked, size limit in Settings); drag & drop; group transfers |
| **Clipboard** | Optional LAN clipboard sync — **Settings → Network** (off / active chat / trusted peers) |
| **Handshake** | Ed25519 signed announce + TCP mesh handshake; block list enforced in the host |
| **Shortcuts** | In-window + optional system-wide (**Alt+1–4**, tray-safe) |
| **Languages** | Full **English / Russian** UI on the stable Electron line |
| **Settings** | Profile, privacy, appearance, network, shortcuts, call devices, transfers, system |
| **Window** | Custom title bar, tray / menu bar, close-to-tray, launch at login |
| **Updates** | Auto-check from GitHub Releases on packaged Electron builds |
| **Signal Corps** | Optional **PROJECTS** workspace (Developer): shared Pad / Board / Canvas / clipboard over the mesh — LAN pair-programming without a cloud SaaS |
| **Overlay** | In-call HUD / overlay on the stable line |
| **Platforms** | Windows, **macOS 12+**, Linux (AppImage / deb on 2.x) |

### Version status

| Line | Role |
|------|------|
| **2.0.3 Morse** | **Stable** — full Electron app above; use this for real use |
| **3.0.0-beta.1 Rust** | **Test preview** — Tauri/Rust mesh + NestUI; open for feedback, not feature-complete |

| Already on Rust beta | Still Electron-only / not in beta |
|----------------------|-----------------------------------|
| Discovery, DMs (text, typing, reactions, edit/pin), file chunks | Groups, group calls, voice channels |
| 1:1 calls (WebRTC + mesh signalling), screen share via OS picker | In-call overlay, Signal Corps Projects |
| Encrypted TCP mesh, NestUI / CraftUI host | Linux installers |
| Windows x64/x86 + macOS 12+ (Intel & Apple silicon) installers | Full RU UI parity (beta ships EN-first) |

## Testing on one PC

| Approach | Works for chat/calls? |
|----------|---------------------|
| **Two BLIP windows on the same PC** | **No** — both bind UDP `42069` and TCP `42070` |
| **VM** (VirtualBox / Hyper-V) with bridged network | **Yes** |
| **Second device** on the same Wi‑Fi | **Yes** — recommended |
| **Hamachi / Radmin / Tailscale** between two machines | **Yes** |
| **Phone** | No mobile app yet — desktop only |

## Install

1. Open [Releases](https://github.com/krwg/blip/releases).
2. For everyday use: download **2.0.3**. For early Rust testing: the pre-release **3.0.0-beta.1**.
3. Install, start BLIP, pick a free BLIP ID (1–64).
4. Repeat on a second machine on the same LAN/VPN with a different ID.

Builds are not code-signed yet. On Windows, SmartScreen may warn: *More info → Run anyway*. On macOS, if Gatekeeper blocks the app, right-click → *Open* on first launch.

Allow **UDP 42069** and **TCP 42070** if peers do not appear.

## How it works

```mermaid
flowchart LR
  subgraph Host["Desktop host"]
    UDP[UDP Discovery :42069]
    TCP[TCP Mesh :42070]
    MDNS[mDNS]
    Bridge[IPC / events]
  end

  subgraph UI["NestUI webview"]
    Nest[Chat / Peers / Dial]
    RTC[WebRTC]
  end

  UDP --> Bridge
  TCP --> Bridge
  MDNS --> UDP
  Bridge <--> Nest
  Nest --> RTC
  TCP -. signalling .-> RTC
```

**Identity.** BLIP ID 1–64. Each device has an Ed25519 key; announcements are signed.

**Discovery.** UDP `42069` + mDNS. Peers show up after a valid announce.

**Mesh.** Chat, call signalling, and file chunks share one TCP session per peer on `42070`. After handshake, payloads are encrypted (X25519 + AES-GCM). Inbound types are allowlisted.

**Calls.** Media is WebRTC. Offer / answer / ICE / hangup travel on the mesh (`call-offer`, …). No media relay — peers must reach each other (LAN or VPN).

### Ports

| Port | Role |
|------|------|
| UDP `42069` | Peer announce |
| TCP `42070` | Mesh handshake, chat, call signalling, files |

## Usage

1. Launch BLIP on each machine on the same network (or VPN).
2. Pick a free number on the **8×8** grid.
3. **SETTINGS** — display name, language (stable), theme, notifications, audio devices.
4. **DIAL** — enter a BLIP ID; **MESSAGE** opens chat, **CALL** starts a voice/video call.
5. **PEERS** — online list with Mesh Pulse latency; click to chat; right-click for label, ping, block.
6. **CHAT** — typing indicator, unread badge, **Ctrl+F** search; hub shows groups on the stable line.
7. **Calls (1:1)** — separate window: **M** mute, **D** deafen, **S** screen share, **F** fullscreen, **Esc** hang up.
8. **Profile / System** — avatar; optional launch at login / close-to-tray.

## Keyboard shortcuts

| Scope | Keys | Action |
|-------|------|--------|
| Main | **Alt+1–4** | Dial / Peers / Chat / Settings |
| Main | **Ctrl+,** | Settings |
| Main | **Ctrl+F** | Chat search (open thread) |
| Main (optional global) | Same + **Ctrl+Shift+D** (DND), hang-up chord | Tray-safe — toggle in Settings → Shortcuts |
| Call window | **M** / **D** / **S** / **F** | Mute / deafen / screen share / fullscreen |
| Call window | **Enter** | Accept incoming |
| Call window | **Esc** | End call |

## Stack

| Layer | Stable (2.0.3) | Rust beta (3.0) |
|-------|----------------|-----------------|
| Shell | Electron | **Tauri 2** |
| Network host | Node (main) | **Rust** (UDP / TCP / mDNS) |
| UI | NestUI (`renderer/`) | NestUI + CraftUI bridged into webview |
| Bundler | Vite | Vite (`ui/`) |
| Media | WebRTC | WebRTC |

## Build from source

**Rust beta (current `main`):**

```bash
git clone https://github.com/krwg/blip.git
cd blip/ui
npm ci
npm run tauri:dev      # desktop app (dev)
npm run tauri:build    # installers for your OS
```

Needs Rust stable, Node (see `.nvmrc`), and [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/). See [CONTRIBUTING.md](CONTRIBUTING.md).

### Repository layout

| Path | Contents |
|------|----------|
| `ui/` | Tauri 2 host — run npm/tauri from here |
| `renderer/` | NestUI (chat, calls, settings, styles) |
| `shared/` | Shared helpers / contracts |
| `docs/` | Architecture, packaging, release notes |
| `build/` | Icons and packaging assets |

## Design tokens

| Token | Value |
|-------|-------|
| Background | `#0a0a0a` |
| Accent | `#00ffc8` |
| Danger | `#ff3366` |
| Borders | `2px solid` |
| Radius | **0** (pixel skin); NestUI uses soft glass corners |

## Known rough edges

- **3.0 beta** is for testing: groups, overlay, Signal Corps, and Linux packages are not on the Tauri build yet.
- Peers must reach each other on UDP `42069` and TCP `42070` (same L2 or a VPN that joins them).
- One instance per machine — ports bind once.
- Unsigned installers may trip SmartScreen / Gatekeeper.

## If something doesn't work

**Peers don't show up.** Same subnet or same VPN; allow UDP `42069` + TCP `42070`; do not run two instances on one PC.

**Call does not connect.** Both peers online with Mesh Pulse latency; same network segment (or STUN/TURN on the stable Electron line if you use multi-subnet VPN).

**Installer blocked.** See Install notes for SmartScreen / Gatekeeper.

**A feature is missing on 3.0 beta.** Check the version status table. Prefer **2.0.3** for the full set, or [open an issue](https://github.com/krwg/blip/issues) to prioritize a port.

## Docs

| | |
|--|--|
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [SECURITY.md](SECURITY.md) | Vulnerability reporting |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community rules |
| [docs/](docs/) | Architecture and notes |
| [Releases](https://github.com/krwg/blip/releases) | Installers and release notes |

## License

[MIT](LICENSE) · [krwg](https://github.com/krwg)
