# Features — BLIP Spark (stable)

Catalog for the stable Electron line. History and removals live in [CHANGELOG.md](../CHANGELOG.md).

| Area | Details |
|------|---------|
| BLIP ID | 8×8 grid, IDs 1–64; TCP conflict check |
| Discovery | UDP `42069` + mDNS fallback |
| Chat | Receipts, reactions, edit/pin, LAN images, linkify, emoji, Ctrl+F search, export, typing, unread |
| Groups | Group chat, name/avatar, voice channels (host relay) |
| Favorites | Local star; sorted first on Peers / Chat |
| Presence | Online / Away / Busy + custom status on the LAN |
| Calls | 1:1 and group call windows; WebRTC voice/video |
| Screen share | Capture + theater layout; fullscreen (F); quality in Settings |
| Mesh Pulse | Auto ping; latency under each peer |
| Trust | First-chat confirm; local block list; Settings → Privacy |
| Avatars | 8×8 from ID; custom upload |
| Themes | CraftUI (pixel) and NestUI; light/dark; sound packs; DND |
| Files | Chunked P2P send; drag & drop; group transfers |
| Clipboard | Optional LAN sync — Settings → Network |
| Handshake | Ed25519 announce + TCP mesh; AES-GCM after ECDH (Electron↔Electron) |
| Shortcuts | In-window + optional global (Alt+1–4) |
| Languages | English / Russian UI |
| Window | Custom title bar; tray; close-to-tray; launch at login |
| Updates | Auto-check from GitHub Releases (packaged builds) |
| Signal Corps | Optional PROJECTS (Developer): Pad / Board / Canvas / clipboard |
| Overlay | In-call HUD |
| BEACON / SteamLAN | Present on the Spark Electron line |
| Platforms | Windows 10/11, macOS 12+, Linux AppImage / deb |

Former MESH+ limits (sounds, themes, profile GIF, Board/Canvas, clipboard size, themed export) are unlocked on Spark with no license key.
