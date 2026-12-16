import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  Field,
  ThemedSelect,
  Hint,
  type CraftPanelCtx,
} from "../primitives";

const LIMITS = [1, 2, 5, 10, 25, 50, 100].map((n) => ({
  value: String(n),
  label: `${n} GB`,
}));

export function TransferPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const cur = String(cfg.maxFileTransferGb || 10);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  return (
    <SettingsPanel>
      <PanelTitle>Transfer</PanelTitle>
      <Hint>Max size for a single file transfer.</Hint>
      <Field label="Max file size">
        <ThemedSelect
          value={LIMITS.some((l) => l.value === cur) ? cur : "10"}
          options={LIMITS}
          onChange={(v) => void patch({ maxFileTransferGb: Number(v) })}
        />
      </Field>
    </SettingsPanel>
  );
}
