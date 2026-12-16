import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  Field,
  ThemedSelect,
  Hint,
  type CraftPanelCtx,
} from "../primitives";

const QUALITY = [
  { value: "max", label: "Max" },
  { value: "high", label: "High" },
  { value: "balanced", label: "Balanced" },
  { value: "low", label: "Low" },
];

export function CallPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  return (
    <SettingsPanel className="settings-panel--call">
      <PanelTitle>Call</PanelTitle>
      <Hint>CEv1 call engine — media path still WIP on Tauri.</Hint>
      <Field label="Stream quality">
        <ThemedSelect
          value={String(cfg.streamQuality || "max")}
          options={QUALITY}
          onChange={(streamQuality) => void patch({ streamQuality })}
        />
      </Field>
      <Field label="Fullscreen quality">
        <ThemedSelect
          value={String(cfg.fullscreenQuality || "max")}
          options={QUALITY}
          onChange={(fullscreenQuality) => void patch({ fullscreenQuality })}
        />
      </Field>
    </SettingsPanel>
  );
}