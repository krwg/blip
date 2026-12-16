# BLIP UI (Tauri host)

Vite serves **`../renderer/`** (NestUI). The Electron preload is replaced by [`bridge/blip-bridge.js`](bridge/blip-bridge.js).

```bash
npm ci
npm run tauri:dev
```
