# BLIP 3.0.0-beta.1 — Rust

Pre-release. First shipping **Tauri 2 + Rust** desktop build (NestUI / CraftUI). No Electron runtime in this package.

## Install

| Platform | Artifact |
| --- | --- |
| Windows 64-bit | `BLIP_*_x64-setup.exe` (NSIS) or `*_x64_*.msi` |
| Windows 32-bit | `BLIP_*_x86-setup.exe` / `*_x86_*.msi` |
| macOS 12+ Intel | `*_x64.dmg` |
| macOS 12+ Apple Silicon | `*_aarch64.dmg` |

Uninstall any older Electron BLIP first if the Start Menu / install folder name clashes. WiX MSI uses a fixed Rust `upgradeCode` so upgrades stay on this product line.

## Works

- LAN peer discovery + TCP mesh DMs (text, typing, reactions, edit/pin, files)
- 1:1 voice/video calls (WebRTC + mesh signalling)
- Settings, themes, DND, privacy block list

## Not ready

- Group calls, BEACON swarm packaging, SteamLAN

## Verify

1. Install on two machines (or VMs) on the same LAN.
2. Set different BLIP IDs → peers appear.
3. Message + Call between them.
