import { defineConfig } from "vite";
import { resolve } from "node:path";
import process from "node:process";

const host = process.env.TAURI_DEV_HOST;
const repoRoot = resolve(__dirname, "..");
const rendererRoot = resolve(repoRoot, "renderer");

// Serve the NestUI renderer (not the thin React scaffold) under Tauri.
export default defineConfig(() => ({
  root: rendererRoot,
  publicDir: false,
  clearScreen: false,
  plugins: [
    {
      name: "blip-bridge",
      resolveId(id) {
        if (id === "/blip-bridge.js" || id === "blip-bridge.js") {
          return resolve(__dirname, "bridge/blip-bridge.js");
        }
        return null;
      },
    },
  ],
  // node_modules live in ui/; Vite root is renderer/
  cacheDir: resolve(__dirname, "node_modules/.vite"),
  resolve: {
    alias: {
      "@tauri-apps/api": resolve(__dirname, "node_modules/@tauri-apps/api"),
      "@tauri-apps/plugin-opener": resolve(
        __dirname,
        "node_modules/@tauri-apps/plugin-opener",
      ),
      "@tauri-apps/plugin-notification": resolve(
        __dirname,
        "node_modules/@tauri-apps/plugin-notification",
      ),
      jspdf: resolve(__dirname, "node_modules/jspdf"),
      marked: resolve(__dirname, "node_modules/marked"),
      dompurify: resolve(__dirname, "node_modules/dompurify"),
    },
  },
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(rendererRoot, "index.html"),
        call: resolve(rendererRoot, "call-window.html"),
      },
    },
  },
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    fs: {
      allow: [repoRoot, resolve(__dirname, "node_modules")],
    },
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ["**/src-tauri/**", "**/ui/src/**"],
    },
  },
}));
