/// <reference types="vite/client" />

declare module "*.css";
declare module "@craft/*.css";
declare module "@craft/call-window-main.js";

declare module "*blip-bridge.js";

declare module "*renderer/main.js" {
  export function bootCraftUI(): Promise<void>;
}

declare module "*renderer/toasts.js" {
  export function showAppToast(opts: {
    title: string;
    body?: string;
    variant?: string;
    durationMs?: number;
  }): unknown;
}

declare module "*renderer/avatar.js" {
  export function createAvatarElement(
    blipId: number,
    scale?: number,
    opts?: { selfBlipId?: number },
  ): HTMLElement;
  export function setSelfAvatarCache(dataUrl: string | null): void;
  export function regenerateAvatar(blipId: number): void;
}

declare module "*renderer/avatar-crop-dialog.js" {
  export function openAvatarCropDialog(file: File): Promise<string | null>;
}

declare module "*renderer/profile-gif-picker.js" {
  export function openProfileGifPicker(opts: { onSelected?: () => void }): void;
}

declare module "*renderer/idle-away.js" {
  export function notePresenceManualChange(status: string): void;
}

declare module "*renderer/mesh-plus.js" {
  export function premiumTierEnabled(config: unknown): boolean;
  export function showPremiumLockedToast(): void;
}

declare module "*shared/mesh-plus-gates.js" {
  export const MESH_PLUS_FEATURES: { profile_gif: string };
  export function readEntitlementMarker(config: unknown): unknown;
  export function gateAllowsCapability(config: unknown, feature: string): boolean;
}

declare module "*renderer/audio.js" {
  export function setSoundPrefs(opts: {
    enabled?: boolean;
    volume?: number;
    notifyVolume?: number;
    callVolume?: number;
    soundPack?: string;
    melodyPack?: string;
  }): void;
  export const sounds: { preview: (name: string) => Promise<boolean> };
}

declare module "*renderer/toast-config.js" {
  export function setDefaultToastDurationMs(ms: number): void;
}

declare module "*renderer/appearance.js" {
  export function applyAppearance(config: unknown): void;
}

declare module "*renderer/confirm-dialog.js" {
  export function openConfirmDialog(opts: {
    title: string;
    body?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    danger?: boolean;
  }): Promise<boolean>;
  export function openAlertDialog(opts: {
    title: string;
    body?: string;
    okLabel?: string;
  }): Promise<void>;
}

declare module "*renderer/dev-mode.js" {
  export function bindAboutVersionUnlock(
    el: HTMLElement,
    opts: {
      getConfig: () => unknown;
      saveConfig: (patch: Record<string, unknown>) => Promise<unknown>;
      onUnlocked?: (config: unknown) => void;
    },
  ): void;
  export function isDeveloperMode(config: unknown): boolean;
}

declare module "*renderer/peer-trust.js" {
  export function blockPeer(peerId: number): void;
  export function unblockPeer(peerId: number): void;
  export function isBlocked(peerId: number): boolean;
}
