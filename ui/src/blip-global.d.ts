export {};

type BlipPeersPayload = { peers?: unknown[]; occupiedIds?: number[] } | unknown[];

declare global {
  interface Window {
    blip?: {
      getConfig: () => Promise<Record<string, unknown>>;
      saveConfig: (patch: Record<string, unknown>) => Promise<Record<string, unknown>>;
      factoryReset?: () => Promise<{ ok?: boolean; config?: Record<string, unknown> }>;
      getAppMetadata?: () => Promise<Record<string, unknown>>;
      getNetworkDiagnostics?: () => Promise<Record<string, unknown>>;
      checkForUpdates?: () => Promise<{ upToDate?: boolean }>;
      openExternal?: (url?: string) => Promise<void> | void;
      getPeers?: () => Promise<BlipPeersPayload>;
      onPeersUpdated?: (cb: (data: BlipPeersPayload) => void) => () => void;
      dialPeer?: (blipId: number) => Promise<unknown>;
      saveAvatar?: (dataUrl: string) => Promise<{ ok?: boolean; error?: string }>;
      clearAvatar?: () => Promise<unknown>;
      [key: string]: unknown;
    };
  }
}
