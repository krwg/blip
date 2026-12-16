/// <reference types="vite/client" />

declare module "*.css";

declare module "*blip-bridge.js";

declare module "*renderer/main.js" {
  export function bootCraftUI(): Promise<void>;
}
