<div align="center">

<!-- <img width="112" height="112" alt="BLIP" src="icon.png" /> -->

# BLIP

**P2P messenger for local networks.** No cloud, no servers, no accounts.  
Text, voice and video between machines on the same LAN or VPN. Pick an ID from 1 to 64, open BLIP on two machines, and they find each other.

Version 3.0 moves the app core to Rust and Tauri 2. It is in beta.

[![Release](https://img.shields.io/github/v/release/krwg/blip?include_prereleases&style=for-the-badge&labelColor=0a0a0a&color=00ffc8)](https://github.com/krwg/blip/releases)
[![Downloads](https://img.shields.io/github/downloads/krwg/blip/total?style=for-the-badge&labelColor=0a0a0a&color=00ffc8&logo=github)](https://github.com/krwg/blip/releases)
[![Tauri](https://img.shields.io/badge/Tauri-2-24C8DB?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0a0a0a)](https://tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-stable-dea584?style=for-the-badge&logo=rust&logoColor=white&labelColor=0a0a0a)](https://www.rust-lang.org/)
[![License](https://img.shields.io/badge/License-MIT-00ffc8?style=for-the-badge&labelColor=0a0a0a)](LICENSE)
[![P2P](https://img.shields.io/badge/P2P-LAN%20%2F%20VPN-00ffc8?style=for-the-badge&labelColor=0a0a0a)]()

[Русский](README.ru.md) · [Site](https://krwg.github.io/blip/) · [Issues](https://github.com/krwg/blip/issues) · [Releases](https://github.com/krwg/blip/releases)

<!-- Add a main-window screenshot here -->

</div>

## Why BLIP

Most messengers need an account and a server somewhere. That is a poor fit when you want to talk to the person at the next desk, to friends on a Hamachi or Radmin VPN network, or when the LAN is up and the internet is not.

BLIP skips the server. Your identity is a number from 1 to 64. Peers find each other on the network itself, and messages go straight from one machine to the other.

## What you get

Everything below is in the current beta, **3.0.0-beta.1 "Rust"**.

- **Discovery without setup.** Peers announce themselves over UDP and mDNS and show up in the list.
- **Direct messages.** Text with typing indicators, reactions, editing and pinning.
- **File transfer.** Files go to the peer in chunks over the same connection as chat.
- **1:1 voice and video calls.** A separate call window, WebRTC for media, signalling over the mesh connection.
- **Encrypted mesh.** Connections between peers are encrypted.
- **LAN and VPN.** It works wherever two machines can reach each other: the same Wi-Fi or Ethernet segment, Hamachi, Radmin VPN, Tailscale.
- **Windows and macOS.** Installers for Windows (x64 and x86, NSIS and MSI) and macOS 12+ (Intel and Apple silicon).

### Beta status

The 3.0 line is a rewrite of the shell and the network layer, and it does not have everything from 2.x yet.

| In 3.0 beta | Not yet on the Tauri build |
|---|---|
| Discovery, DMs, file chunks, 1:1 calls | Group calls |
| NestUI / CraftUI on Vite + React | BEACON (file swarm) |
| | SteamLAN |

The latest stable release is **2.0.3 "Morse"** (Electron). It includes groups with voice channels, BEACON, screen sharing, the in-call overlay, and Linux packages. If you need those today, use 2.0.3 and treat 3.0 as a preview.

---

## Install

1. Download the installer for your system from [Releases](https://github.com/krwg/blip/releases). Use the pre-release marked `3.0.0-beta.1`, or 2.0.3 for the stable line.
2. Install it and start BLIP. Choose a BLIP ID from 1 to 64.
3. Repeat on a second machine in the same network with a different ID. The two should appear in each other's peers list.

Builds are not code-signed yet. On Windows, SmartScreen may warn: choose *More info → Run anyway*. On macOS, if Gatekeeper blocks the app, right-click it and choose *Open* on first launch.

Two copies on one machine will not work, because the ports are fixed (see below). Test with two PCs, or a PC and a VM with a bridged network.

## How it works

**Identity.** A BLIP ID from 1 to 64. Each device has an Ed25519 key. Announcements are signed, and peers with invalid or missing signatures are ignored.

**Discovery.** Peers announce on UDP `42069` and over mDNS. A peer is added to the list only after its announcement checks out.

**Mesh connection.** Chat, call signalling and file transfer share one TCP connection per peer on port `42070`. After the handshake, application payloads are encrypted (X25519 key agreement, AES-256-GCM). The receiving side processes only an allowlist of message types.

**Calls.** Media is WebRTC. Offers, answers, ICE candidates and hang-up go over the mesh connection as `call-offer`, answer, ICE and hangup messages. On a LAN the peers connect directly. There is no relay.

**Files.** Sent as chunks over TCP.

### Ports

| Port | Role |
|------|------|
| UDP `42069` | Peer announce |
| TCP `42070` | Mesh handshake, chat, call signalling, files |

If your firewall blocks them, peers will not see each other.

## Known rough edges

- This is a beta. Group calls, BEACON and SteamLAN are not available on the Tauri build yet.
- The 3.0 beta ships Windows and macOS installers only. Linux packages exist for the 2.x line.
- Peers must reach each other directly on UDP `42069` and TCP `42070`. Across different networks you need a VPN that joins them.
- One instance per machine, because the ports are bound once.
- The `v3.0.0-beta.1` tag was re-cut on 2026-12-17 with the Rust build. If you downloaded an installer from that tag earlier, reinstall.

## If something doesn't work

**Peers don't show up.** Check that both machines are on the same network segment or the same VPN network. Allow UDP `42069` and TCP `42070` in the firewall on both. Make sure you are not running two instances on one machine.

**The installer is blocked.** See the SmartScreen and Gatekeeper notes under Install.

**A feature from 2.x is missing.** Check the beta status table above. If it is not listed as working, it is probably not ported yet. [Open an issue](https://github.com/krwg/blip/issues) if you need it prioritised.

## Build from source

```bash
git clone https://github.com/krwg/blip.git
cd blip/ui
npm ci
npm run tauri:dev     # run the desktop app in dev mode
npm run tauri:build   # build installers for your OS
```

You need the Rust stable toolchain, Node.js (the version is in `.nvmrc`), and the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS: MSVC Build Tools on Windows, Xcode Command Line Tools on macOS. See [CONTRIBUTING.md](CONTRIBUTING.md).

### Repository layout

| Path | Contents |
|------|----------|
| `ui/` | The Tauri 2 app. Run the commands above from here. |
| `renderer/` | NestUI, bridged into the webview. |
| `shared/` | Code shared between modules. |
| `docs/` | Documentation. |
| `build/` | Build assets. |

## Docs

| | |
|--|--|
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to contribute |
| [SECURITY.md](SECURITY.md) | Vulnerability reporting |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Community rules |
| [docs/](docs/) | Architecture and other notes |
| [Releases](https://github.com/krwg/blip/releases) | Installers and release notes |

## License

[MIT](LICENSE) · [krwg](https://github.com/krwg)
