<div align="center">

<img src="docs/og-image.png" alt="BLIP — The internet is down. The LAN isn't." width="840" />

# BLIP

BLIP is a serverless desktop messenger for machines on one LAN or VPN: text, files, and WebRTC calls with no accounts or infrastructure. Peers find each other via UDP broadcast and mDNS; each pair talks over one encrypted TCP session. Up to 64 peers per network (IDs 1–64).

[![Stable](https://img.shields.io/github/v/release/krwg/blip?label=stable)](https://github.com/krwg/blip/releases/latest)
[![beta](https://img.shields.io/github/v/release/krwg/blip?include_prereleases&filter=*beta*&label=beta)](https://github.com/krwg/blip/releases?q=prerelease%3Atrue)
[![Downloads](https://img.shields.io/github/downloads/krwg/blip/total)](https://github.com/krwg/blip/releases)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/krwg/blip/ci.yml?branch=main)](https://github.com/krwg/blip/actions/workflows/ci.yml)
[![Windows](https://img.shields.io/badge/Windows-10%2F11-0078D6?logo=windows&logoColor=white)](https://github.com/krwg/blip/releases/latest)
[![macOS](https://img.shields.io/badge/macOS-12%2B-111111?logo=apple&logoColor=white)](https://github.com/krwg/blip/releases/latest)
[![Linux](https://img.shields.io/badge/Linux-AppImage%20%7C%20deb-FCC624?logo=linux&logoColor=black)](https://github.com/krwg/blip/releases/latest)

[Русский](README.ru.md) · [Site](https://krwg.github.io/blip/) · [Issues](https://github.com/krwg/blip/issues) · [Releases](https://github.com/krwg/blip/releases)

</div>

## Status

| Line | Role |
|------|------|
| **[Stable / Spark](https://github.com/krwg/blip/releases/latest)** | Last Electron client — full feature set (groups, BEACON, SteamLAN, CraftUI/NestUI). Version is on the **stable** badge. |
| **Rust 3.x (Tauri)** | Pre-release mesh rewrite — newest tagged beta is on the **beta** badge |

Day-to-day: install [the latest stable](https://github.com/krwg/blip/releases/latest). Try Rust only for early access; that path still lacks groups / BEACON / SteamLAN.

## Quick start

1. Download the latest stable from [Releases](https://github.com/krwg/blip/releases/latest) (Windows 10/11, macOS 12+, Linux `.AppImage` / `.deb`).
2. Allow **UDP 42069** and **TCP 42070** in the firewall.
3. Start BLIP on two devices on the same LAN or VPN, pick different IDs (1–64).

Installers are not Apple/Microsoft code-signed, so SmartScreen / Gatekeeper may warn (*More info → Run anyway*, or right-click → *Open*). Each release ships a `SHA256SUMS` file next to the installers:

```bash
# after downloading the asset and SHA256SUMS from the same release page
sha256sum -c SHA256SUMS --ignore-missing
# Windows (PowerShell): Get-FileHash .\BLIP-Setup-*.exe -Algorithm SHA256
```

A checksum from the same release page catches a corrupt download. It does **not** prove the release was not replaced if the GitHub account or repo is compromised. For provenance of CI-built artifacts, prefer [GitHub artifact attestations](https://docs.github.com/en/actions/security-guides/using-artifact-attestations-to-establish-provenance-for-builds) (`actions/attest-build-provenance`) and verify with `gh attestation verify <file> --repo krwg/blip` when an attestation is attached to that release.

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

BLIP ID 1–64 is a dial address, not a cryptographic identity — anyone on the subnet can claim an unused number. Signing stops trivial spoofing of an already-seen peer’s announce; it does not stop a malicious LAN host, and the first contact is MITM-sensitive until TOFU pins the key. Cross-stack sessions with Rust beta use a transitional plaintext bridge after TOFU — see the Spark release notes on [Releases](https://github.com/krwg/blip/releases/latest).

## Limitations

- Fixed ports; one running instance per machine
- No relay and no NAT traversal — same L2 segment or a VPN that joins peers
- Installers are not vendor code-signed; use `SHA256SUMS` / attestations as above
- Desktop only (no mobile app)

## Build from source

Stable Electron builds come from the Spark release branch (`release/2.5.0-spark` / the tag on [latest stable](https://github.com/krwg/blip/releases/latest)). Current `main` is the Tauri/Rust beta:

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
