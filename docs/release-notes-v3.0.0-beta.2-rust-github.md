# BLIP 3.0.0-beta.2 — Rust

Pre-release. Tauri 2 + Rust desktop build. Compatible handshake with Electron Spark after TOFU (transitional plaintext bridge for mixed sessions).

## Install

| Platform | Artifact |
| --- | --- |
| Windows 10/11 64-bit | NSIS `*_x64-setup.exe` or MSI |
| Windows 10/11 32-bit | NSIS `*_x86-setup.exe` or MSI |
| macOS 12+ Intel | `*_x64.dmg` |
| macOS 12+ Apple Silicon | `*_aarch64.dmg` |
| Linux | `.AppImage` / `.deb` |

Prefer uninstalling older Electron BLIP first if the install folder name clashes.

## Works

- LAN peer discovery + TCP mesh DMs (text, typing, reactions, edit/pin, files)
- 1:1 voice/video calls (WebRTC + mesh signalling)
- Settings, themes, DND, privacy block list
- Electron Spark ↔ Rust beta discovery / dial (see Spark notes for the mixed-session caveat)

## Not ready

- Group calls, BEACON, SteamLAN, overlay

## Verify

1. Install on two machines (or VMs) on the same LAN.
2. Set different BLIP IDs → peers appear.
3. Message + Call between them.
4. Optional: one peer on Spark 2.5.0, one on this beta — confirm dial after TOFU.
