# BLIP 2.5.0 — Spark

**The final Electron release.** Codename **Spark**. Based on `2.0.6-beta1`.

---

First of all, congratulations to everyone using BLIP on an important milestone — a full client architecture update that is already underway.

**BLIP is moving to Rust and Tauri.** This is not just a stack swap or another UI refresh. The goal is a faster, lighter, more stable, and more predictable app: better performance, lower resource use, more reliable networking, fixing long-standing issues, and continuing to grow the product.

Thank you to everyone who used BLIP from the **0.x** days through **2.5.0** — who tested early builds, reported bugs, suggested ideas, came back for new releases, or simply kept the app in daily use.

BLIP started as a small local Discord alternative for friends on the same network. No grand plans, no heavy infrastructure, no commercial ambitions — just a messenger that worked the way we needed.

Over time it grew far beyond that. New features, its own ecosystem, users outside our circle, and thousands of downloads. It means a lot that something built for myself and friends turned out useful for others too.

That is why I did not want to leave the old Electron app as it was. Ending that chapter without a proper final release would have felt wrong.

**BLIP 2.5.0 is the last Electron release.** It should be a complete, open, fully featured client you can still come back to even after development moves to Rust.

One more important change: **MESH+ is no longer a feature gate.** Formal subscription and activation are gone. Keys used to be handed out by email; it was never a real commercial model. Everything is available to everyone — no keys, no payments, no extra conditions.

Thank you for being part of this story. Hope you stay with BLIP for the next chapter.

---

## What's new

### MESH+ is now free

Everything that used to sit behind MESH+ is free:

- Premium notification sounds
- Extra themes
- Profile GIF
- Signal Corps Board / Canvas
- Expanded clipboard
- Themed chat export
- Other former MESH+ limits

Activation UI and license keys are unused. No subscription signup required.

### Rust client interoperability

**2.5.0** works with the new Rust client **BLIP 3.0.0-beta.2+**.

Electron and Rust peers can share a mesh for:

- Discovery
- Direct messages
- 1:1 voice / video calls

Migration is already happening at the protocol layer, not only in the rewrite.

### Final Electron feature set

**2.5.0** keeps the full Electron line — not a cut-down bridge build:

- Group chats
- BEACON
- SteamLAN
- Mesh discovery
- Calls and the rest of what Morse / Spark already shipped

Prefer **2.5.0** when you need that full Electron set. The Tauri **3.x Rust** line is the forward path and is still catching up on groups / BEACON / SteamLAN.

---

## Technical notes

### Release positioning

| Component | Status |
|-----------|--------|
| **BLIP 2.5.0** | Final Electron release |
| Codename | Spark |
| Architecture | Electron |
| Base | `2.0.6-beta1` |
| **BLIP 3.0.x** | Rust / Tauri (codename **Rust**) |

Main development continues on Rust/Tauri. The Electron client will not get new feature releases.

### Electron ↔ Rust interoperability

Cross-generation handshake uses shared field aliases. Supported today:

- Peer discovery
- Direct messages
- 1:1 calls

**Security note:** cross-stack sessions use a transitional bridge — after TOFU handshake, traffic is **plaintext TCP**. Full **AES-GCM** envelopes still apply between Electron peers; that sealed path is not implemented for Electron ↔ Rust yet. Treat this as a migration step, not the final secure transport.

---

## Install

| OS | File |
|----|------|
| Windows | `BLIP-Setup-2.5.0.exe`, `BLIP-2.5.0-Portable.exe` |
| macOS 12+ | `BLIP-2.5.0-mac-arm64.dmg`, `BLIP-2.5.0-mac-x64.dmg` (+ zip / `latest-mac.yml` for auto-update) |
| Linux | AppImage / deb when attached |

Minimum macOS: **12.0**.
