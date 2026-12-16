<div align="center">

# BLIP

**P2P messenger for local networks** — no cloud, no servers, no accounts.

[![Version](https://img.shields.io/badge/version-3.0.0_Rust-00ffc8?style=for-the-badge&labelColor=0a0a0a)](https://github.com/krwg/blip/releases)
[![Downloads](https://img.shields.io/github/downloads/krwg/blip/total?style=for-the-badge&labelColor=0a0a0a&color=00ffc8&logo=github)](https://github.com/krwg/blip/releases)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0a0a0a)](https://tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-stable-dea584?style=for-the-badge&logo=rust&logoColor=white&labelColor=0a0a0a)](https://www.rust-lang.org/)
[![License](https://img.shields.io/badge/License-GPLv3-00ffc8?style=for-the-badge&labelColor=0a0a0a)](LICENSE)
[![P2P](https://img.shields.io/badge/P2P-LAN%20%2F%20VPN-00ffc8?style=for-the-badge&labelColor=0a0a0a)]()

[**Site**](https://krwg.github.io/blip/) · [**Issues**](https://github.com/krwg/blip/issues) · [**Releases**](https://github.com/krwg/blip/releases)

</div>

## What it is

Desktop app for **text / voice / video** on LAN (or Hamachi / Radmin / Tailscale-style VPN). Identity is a **BLIP ID 1–64**. Discovery uses UDP `42069` + mDNS; chat and signalling use TCP `42070`.

**3.0.0** runs on **Tauri 2 + Rust** with the existing NestUI (`renderer/`) bridged into the webview.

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

## Ports

| Port | Role |
|------|------|
| UDP `42069` | Peer announce |
| TCP `42070` | Mesh handshake, chat, call signalling, files |

## License

[GPL-3.0](LICENSE)
