<div align="center">

# BLIP

BLIP is a serverless desktop messenger for machines on one LAN or VPN: text, files, and WebRTC calls with no accounts or infrastructure. Peers find each other via UDP broadcast and mDNS; each pair talks over one encrypted TCP session. Up to 64 peers per network (IDs 1–64).

[![Stable](https://img.shields.io/github/v/release/krwg/blip?label=stable)](https://github.com/krwg/blip/releases/latest)
[![Rust beta](https://img.shields.io/github/v/release/krwg/blip?include_prereleases&filter=*beta*&label=Rust%20beta)](https://github.com/krwg/blip/releases?q=prerelease%3Atrue)
[![Downloads](https://img.shields.io/github/downloads/krwg/blip/total)](https://github.com/krwg/blip/releases)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/krwg/blip/ci.yml?branch=main)](https://github.com/krwg/blip/actions/workflows/ci.yml)

[Русский](README.ru.md) · [Site](https://krwg.github.io/blip/) · [Issues](https://github.com/krwg/blip/issues) · [Releases](https://github.com/krwg/blip/releases)

</div>

## Status

| Line | Role |
|------|------|
| **[2.5.0 Spark](https://github.com/krwg/blip/releases/tag/v2.5.0)** | Stable — last Electron client; full feature set (groups, BEACON, SteamLAN, CraftUI/NestUI) |
| **Rust 3.x (Tauri)** | Pre-release — mesh rewrite; see the **Rust beta** badge for the newest tagged beta |

Day-to-day: install **2.5.0**. Try Rust only if you want early access and can live with gaps (no groups / BEACON / SteamLAN yet on that path).

## Quick start

1. Download **2.5.0** from [Releases](https://github.com/krwg/blip/releases/tag/v2.5.0) (Windows 10/11, macOS 12+, Linux `.AppImage` / `.deb`).
2. Allow **UDP 42069** and **TCP 42070** in the firewall.
3. Start BLIP on two devices on the same LAN or VPN, pick different IDs (1–64).

Installers are not code-signed. Windows SmartScreen / macOS Gatekeeper may warn — use *More info → Run anyway* or right-click → *Open*. Verify downloads with SHA-256:

| Asset | SHA-256 |
|-------|---------|
| `BLIP-Setup-2.5.0.exe` | `3dd355ecb6809a73aa2fb4d37d284e70722f85b926342e77bd81ac6db83b75a6` |
| `BLIP-2.5.0-Portable.exe` | `d72868d2050b4c4739bd197b25f4aece7e19c4c95c54e8163782bfafe579462e` |
| `BLIP-2.5.0-linux-x86_64.AppImage` | `4161a4fb1531093899ccaaaf9e3a3ca8a617902c3bde5853791f1f5c67a79069` |
| `BLIP_2.5.0_linux_amd64.deb` | `aeb750b007a5291f1e1d17361073fab7b9207a8cd8d88c0cbb9a56fe340034c3` |

Two BLIP processes on one PC will fail — both bind the same ports. Use a second machine, a bridged VM, or a VPN between hosts.

## What sets BLIP apart

- No accounts or central servers — discovery stays on your network
- Direct mesh: chat, files, and call signalling on one TCP session per peer
- WebRTC calls without a media relay (peers must reach each other)
- CraftUI (pixel) and NestUI skins; EN/RU UI on the Electron line
- Optional LAN tools: groups, BEACON, SteamLAN, Signal Corps Projects

Full feature list: [docs/features.md](docs/features.md).

## How it works

```mermaid
flowchart LR
  subgraph Host["Desktop host"]
    UDP[UDP Discovery :42069]
    TCP[TCP Mesh :42070]
    MDNS[mDNS]
  end
  subgraph UI["UI"]
    Nest[Chat / Peers / Dial]
    RTC[WebRTC]
  end
  UDP --> Nest
  TCP --> Nest
  MDNS --> UDP
  Nest --> RTC
  TCP -. signalling .-> RTC
```

| Port | Role |
|------|------|
| UDP `42069` | Peer announce |
| TCP `42070` | Handshake, chat, call signalling, files |

**Security (Electron Spark).** Each device holds an Ed25519 key used to sign UDP announces and the TCP mesh handshake. After handshake, Electron↔Electron payloads use X25519 + AES-GCM. Trust is TOFU: the first accepted key for a BLIP ID is remembered; a later key change for the same ID is rejected unless you clear known peers / re-confirm.

BLIP ID 1–64 is a dial address, not a cryptographic identity — anyone on the subnet can claim an unused number. Signing stops trivial spoofing of an already-seen peer’s announce; it does not stop a malicious LAN host, and the first contact is MITM-sensitive until TOFU pins the key. Cross-stack sessions with Rust beta use a transitional plaintext bridge after TOFU — see the 2.5.0 release notes.

## Limitations

- Fixed ports; one running instance per machine
- No relay and no NAT traversal — same L2 segment or a VPN that joins peers
- Installers are unsigned (use the SHA-256 table above)
- Desktop only (no mobile app)

## Build from source

Stable Electron line lives on tag [`v2.5.0`](https://github.com/krwg/blip/tree/v2.5.0) / branch `release/2.5.0-spark`. Current `main` is the Tauri/Rust beta:

```bash
git clone https://github.com/krwg/blip.git
cd blip/ui
npm ci
npm run tauri:dev
```

Needs Rust stable, Node (see `.nvmrc`), and [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/). See [CONTRIBUTING.md](CONTRIBUTING.md).

## Docs

| | |
|--|--|
| [docs/features.md](docs/features.md) | Feature catalog (Spark) |
| [docs/usage.md](docs/usage.md) | UI walkthrough |
| [docs/shortcuts.md](docs/shortcuts.md) | Keyboard shortcuts |
| [docs/troubleshooting.md](docs/troubleshooting.md) | Common failures |
| [docs/stack.md](docs/stack.md) | Electron vs Tauri stack |
| [docs/design-tokens.md](docs/design-tokens.md) | CraftUI color tokens |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
| [SECURITY.md](SECURITY.md) | Vulnerability reporting |

## License

[MIT](LICENSE) · [krwg](https://github.com/krwg)
