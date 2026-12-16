import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  PixelToggle,
  Hint,
  type CraftPanelCtx,
} from "../primitives";

export function SystemPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  return (
    <SettingsPanel>
      <PanelTitle>System</PanelTitle>
      <PixelToggle
        checked={!!cfg.closeToTray}
        label="Close to tray"
        onChange={(closeToTray) => void patch({ closeToTray })}
      />
      <PixelToggle
        checked={!!cfg.launchAtLogin}
        label="Launch at login"
        onChange={(launchAtLogin) => void patch({ launchAtLogin })}
      />
      <PixelToggle
        checked={!!cfg.presenceDetectEnabled}
        label="Detect presence"
        onChange={(presenceDetectEnabled) => void patch({ presenceDetectEnabled })}
      />
      <PixelToggle
        checked={!!cfg.presenceShareEnabled}
        label="Share presence"
        onChange={(presenceShareEnabled) => void patch({ presenceShareEnabled })}
      />
      <Hint>Overlay controls removed in CraftUI 1.0.</Hint>
    </SettingsPanel>
  );
}
