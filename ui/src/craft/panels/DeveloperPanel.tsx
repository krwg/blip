import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  PixelToggle,
  Hint,
  type CraftPanelCtx,
} from "../primitives";

export function DeveloperPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const [busy, setBusy] = useState(false);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  async function factoryReset() {
    if (!window.confirm("Factory reset? This wipes local config and media stores.")) return;
    setBusy(true);
    try {
      const res = await window.blip?.factoryReset?.();
      if (res?.config) {
        setCfg(res.config);
        ctx.refresh?.();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsPanel className="settings-panel--developer">
      <PanelTitle>Developer</PanelTitle>
      <PixelToggle
        checked={!!cfg.devMeshTrace}
        label="Mesh trace logging"
        onChange={(devMeshTrace) => void patch({ devMeshTrace })}
      />
      <PixelToggle
        checked={!!cfg.globalShortcutsEnabled}
        label="Global shortcuts"
        onChange={(globalShortcutsEnabled) => void patch({ globalShortcutsEnabled })}
      />
      <Hint>SteamLAN / Beacon / Projects stubs removed from CraftUI.</Hint>
      <button type="button" className="btn" disabled={busy} onClick={() => void factoryReset()}>
        Factory reset
      </button>
    </SettingsPanel>
  );
}
