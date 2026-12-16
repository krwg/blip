<div align="center">

# BLIP

**P2P messenger for local networks** — no cloud, no servers, no accounts.

[![Version](https://img.shields.io/badge/version-3.0.0_Rust-00ffc8?style=for-the-badge&labelColor=0a0a0a)](https://github.com/krwg/blip/releases)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0a0a0a)](https://tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-stable-dea584?style=for-the-badge&logo=rust&logoColor=white&labelColor=0a0a0a)](https://www.rust-lang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black&labelColor=0a0a0a)](https://react.dev/)
[![License](https://img.shields.io/badge/License-GPLv3-00ffc8?style=for-the-badge&labelColor=0a0a0a)](LICENSE)
[![P2P](https://img.shields.io/badge/P2P-LAN%20%2F%20VPN-00ffc8?style=for-the-badge&labelColor=0a0a0a)]()

[**Site**](https://krwg.github.io/blip/) · [**Issues**](https://github.com/krwg/blip/issues) · [**Migration map**](docs/TAURI-MIGRATION.md)

</div>

## What it is

Desktop app for **text / voice / video** on LAN (or Hamachi / Radmin / Tailscale-style VPN). Identity is a **BLIP ID 1–64**. Discovery uses UDP `42069` + mDNS; chat and signalling use TCP `42070`.

**3.0.0 Rust** runs on **Tauri 2 + Rust + React** under [`ui/`](ui/). Electron has been removed.

## Quick start

```bash
git clone https://github.com/krwg/blip.git
cd blip/ui
npm ci
npm run tauri:dev
```

Windows installer:

```bash
cd ui
npm run tauri:build
```

See [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`docs/TAURI-MIGRATION.md`](docs/TAURI-MIGRATION.md).

## Keep / cut (3.0.0)

| Keep | Cut |
|------|-----|
| UDP/mDNS discovery, peers, 1:1 chat | BEACON / Маяк |
| 1:1 calls + screen share (webview WebRTC) | Groups / community / voice channels |
| Chunked 1:1 files | MESH+ license |
| Tray, shortcuts, notify, autostart, updater | Overlay, SteamLAN, Signal Corps |

## Ports

| Port | Role |
|------|------|
| UDP `42069` | Peer announce |
| TCP `42070` | Mesh handshake, chat, call signalling, files |

## License

[GPL-3.0](LICENSE)
