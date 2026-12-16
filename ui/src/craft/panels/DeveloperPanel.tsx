import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  PixelToggle,
  type CraftPanelCtx,
} from "../primitives";

export function DeveloperPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const [busy, setBusy] = useState(false);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
    ctx.refresh?.();
    return next;
  }

  async function factoryReset() {
    const { openConfirmDialog } = await import("../../../../renderer/confirm-dialog.js");
    const ok = await openConfirmDialog({
      title: "Factory reset",
      body: "Wipe local config, avatar, and media stores? This cannot be undone.",
      confirmLabel: "Reset",
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      if (ctx.onFactoryReset) {
        await ctx.onFactoryReset();
        return;
      }
      const res = await window.blip?.factoryReset?.();
      if (res?.config) {
        setCfg(res.config);
        ctx.refresh?.();
      }
    } finally {
      setBusy(false);
    }
  }

  async function hideDeveloper() {
    await patch({ developerMode: false });
  }

  return (
    <SettingsPanel className="settings-panel--developer">
      <PanelTitle hint="Advanced toggles. Factory reset wipes local BLIP data on this device.">
        Developer
      </PanelTitle>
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
      <PixelToggle
        checked={!!cfg.devProjectsEnabled}
        label="Projects (experimental)"
        onChange={(devProjectsEnabled) => void patch({ devProjectsEnabled })}
      />
      <PixelToggle
        checked={!!cfg.devBeaconEnabled}
        label="Beacon mesh tools"
        onChange={(devBeaconEnabled) => void patch({ devBeaconEnabled })}
      />
      <div className="settings-id-row">
        <button type="button" className="btn btn-lang" onClick={() => void hideDeveloper()}>
          Hide developer
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={busy}
          onClick={() => void factoryReset()}
        >
          Factory reset
        </button>
      </div>
    </SettingsPanel>
  );
}
