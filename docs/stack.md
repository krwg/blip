# Stack comparison

| Layer | Stable Spark (2.5.0) | Rust beta (3.x) |
|-------|----------------------|-----------------|
| Shell | Electron | Tauri 2 |
| Network host | Node (main) | Rust (UDP / TCP / mDNS) |
| UI | NestUI / CraftUI (`renderer/`) | NestUI + CraftUI bridged into webview |
| Bundler | Vite | Vite (`ui/`) |
| Media | WebRTC | WebRTC |

Repository layout on `main` (Rust):

| Path | Contents |
|------|----------|
| `ui/` | Tauri 2 host |
| `renderer/` | NestUI / CraftUI |
| `shared/` | Shared helpers |
| `docs/` | Architecture and notes |
| `build/` | Icons and packaging |
