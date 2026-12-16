import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  PixelToggle,
  type CraftPanelCtx,
} from "../primitives";

export function NotificationsPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  return (
    <SettingsPanel>
      <PanelTitle>Notifications</PanelTitle>
      <PixelToggle
        checked={cfg.desktopNotifications !== false}
        label="Desktop notifications"
        onChange={(desktopNotifications) => void patch({ desktopNotifications })}
      />
      <PixelToggle
        checked={cfg.desktopCallNotifications !== false}
        label="Call notifications"
        onChange={(desktopCallNotifications) => void patch({ desktopCallNotifications })}
      />
      <PixelToggle
        checked={!!cfg.doNotDisturb}
        label="Do not disturb"
        onChange={(doNotDisturb) => void patch({ doNotDisturb })}
      />
    </SettingsPanel>
  );
}
