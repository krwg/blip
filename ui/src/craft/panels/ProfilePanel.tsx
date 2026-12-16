import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  Field,
  ThemedSelect,
  Hint,
  type CraftPanelCtx,
} from "../primitives";

const PRESENCE = [
  { value: "online", label: "Online" },
  { value: "away", label: "Away" },
  { value: "dnd", label: "Do not disturb" },
  { value: "invisible", label: "Invisible" },
];

export function ProfilePanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const [name, setName] = useState(String(cfg.displayName || "Operator"));
  const [status, setStatus] = useState(String(cfg.customStatus || cfg.presenceText || ""));

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
    ctx.refresh?.();
  }

  return (
    <SettingsPanel>
      <PanelTitle>Profile</PanelTitle>
      <Hint>
        Your ID: #{Number(cfg.blipId) || 1} (change ID from the grid)
      </Hint>
      <Field label="Display name">
        <input
          className="blip-select"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => void patch({ displayName: name.trim() || "Operator" })}
        />
      </Field>
      <Field label="Presence">
        <ThemedSelect
          value={String(cfg.presenceStatus || "online")}
          options={PRESENCE}
          onChange={(presenceStatus) => void patch({ presenceStatus })}
        />
      </Field>
      <Field label="Custom status">
        <input
          className="blip-select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          onBlur={() =>
            void patch({ customStatus: status, presenceText: status })
          }
        />
      </Field>
    </SettingsPanel>
  );
}
