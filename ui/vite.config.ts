import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import process from "node:process";

const host = process.env.TAURI_DEV_HOST;
const repoRoot = resolve(__dirname, "..");
const rendererRoot = resolve(repoRoot, "renderer");

// React host (ui/) mounts CraftUI from ../renderer via blip-bridge → Rust.
export default defineConfig(async () => ({
  root: __dirname,
  publicDir: false,
  clearScreen: false,
  plugins: [
    react(),
    {
      name: "blip-bridge",
      resolveId(id: string) {
        if (id === "/blip-bridge.js" || id === "blip-bridge.js") {
          return resolve(__dirname, "bridge/blip-bridge.js");
        }
        return null;
      },
    },
  ],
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
      "@craft": rendererRoot,
      "@shared": resolve(repoRoot, "shared"),
    },
  },
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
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
      ignored: ["**/src-tauri/**"],
    },
  },
}));
