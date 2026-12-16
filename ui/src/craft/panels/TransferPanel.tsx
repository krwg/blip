import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  Field,
  ThemedSelect,
  type CraftPanelCtx,
} from "../primitives";

const LIMITS = [1, 2, 5, 10, 25, 50, 100].map((n) => ({
  value: String(n),
  label: `${n} GB`,
}));

const SPEEDS = [
  { value: "slow", label: "Slow" },
  { value: "normal", label: "Normal" },
  { value: "fast", label: "Fast" },
];

export function TransferPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const cur = String(cfg.maxFileTransferGb || 10);
  const speed = String(cfg.fileTransferSpeed || "normal");

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  return (
    <SettingsPanel>
      <PanelTitle hint="Limits apply to a single LAN file transfer.">Transfer</PanelTitle>
      <Field label="Max file size">
        <ThemedSelect
          value={LIMITS.some((l) => l.value === cur) ? cur : "10"}
          options={LIMITS}
          onChange={(v) => void patch({ maxFileTransferGb: Number(v) })}
        />
      </Field>
      <Field label="Transfer speed" hint="Caps chunk pacing on the mesh.">
        <ThemedSelect
          value={SPEEDS.some((s) => s.value === speed) ? speed : "normal"}
          options={SPEEDS}
          onChange={(fileTransferSpeed) => void patch({ fileTransferSpeed })}
        />
      </Field>
    </SettingsPanel>
  );
}
