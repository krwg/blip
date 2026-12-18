# BLIP [3.0.0-beta.2] — Rust

**Pre-release · Tauri 2 + Rust**

Pre-release. Tauri 2 + Rust desktop build. Compatible handshake with Electron Spark after TOFU (transitional plaintext bridge for mixed sessions).

The second beta release of BLIP's Rust-based desktop client.

This release introduces the first beta builds for **macOS 12+ and Linux**, expands platform availability, and focuses on improving overall stability, performance, and codebase maintainability.

The transition from Electron to Rust is still in progress. This release also continues the gradual removal of legacy code while preserving interoperability with Electron Spark.

## What's changed

- **macOS support** — first beta release for macOS 12+, including Intel and Apple Silicon builds.
- **Linux support** — first beta release with AppImage and Debian package builds.
- **Performance improvements** — optimized internal operations and reduced unnecessary overhead.
- **Bug fixes** — resolved issues discovered during development and testing.
- **Codebase cleanup** — partially removed legacy code and simplified parts of the Rust implementation.
- **Stability improvements** — refinements to existing functionality and internal communication flows.

## Compatibility

**Electron Spark ↔ Rust Beta**

The Rust client retains compatible peer discovery and dialing with Electron Spark.

Mixed-version sessions use a transitional plaintext bridge during the initial handshake and transition through TOFU (Trust On First Use).

See the Electron Spark release notes for additional compatibility details.

## Install

| Platform | Artifact |
| --- | --- |
| Windows 10/11 64-bit | NSIS `*_x64-setup.exe` or MSI |
| Windows 10/11 32-bit | NSIS `*_x86-setup.exe` or MSI |
| macOS 12+ Intel | `*_x64.dmg` |
| macOS 12+ Apple Silicon | `*_aarch64.dmg` |
| Linux | `.AppImage` / `.deb` |

Prefer uninstalling older Electron BLIP first if the install folder name clashes.

**Note:** If the existing Electron BLIP installation uses a conflicting installation directory, uninstall it before installing the Rust build.

## Works

- LAN peer discovery + TCP mesh DMs (text, typing, reactions, edit/pin, files)
- File transfers
- 1:1 voice/video calls (WebRTC + mesh signalling)
- Settings, themes, DND, privacy block list
- Electron Spark ↔ Rust beta discovery / dial (see Spark notes for the mixed-session caveat)

## Not ready

- Group calls, BEACON, SteamLAN, overlay

The following features are not included in this beta: group calls, BEACON, SteamLAN, and the in-game overlay.

## Verify

1. Install on two machines (or VMs) on the same LAN.
2. Set different BLIP IDs → peers appear.
3. Message + Call between them.
4. Optional: one peer on Spark [2.5.0], one on this beta — confirm dial after TOFU.

A basic two-peer test is recommended: install on two LAN machines (or VMs), assign different BLIP IDs, confirm discovery, then exercise DMs, file transfer, and a 1:1 voice or video call. Optionally pair Electron Spark [2.5.0] with this Rust beta and verify discovery and dialing after TOFU.

## Known limitations

This is an early beta release. Some functionality remains incomplete, and compatibility between Electron and Rust clients still relies on transitional mechanisms.

Feedback, bug reports and reproducible issues are welcome.
