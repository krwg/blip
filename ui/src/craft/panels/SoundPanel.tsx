import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  PixelToggle,
  ThemedSelect,
  Field,
  type CraftPanelCtx,
} from "../primitives";

const SOUND_PACKS = [
  { value: "signal", label: "Signal" },
  { value: "nest", label: "Nest" },
];
const MELODY_PACKS = [{ value: "nest", label: "Nest" }];

export function SoundPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const volPct = Math.round(
    (typeof cfg.uiSoundsVolume === "number" ? (cfg.uiSoundsVolume as number) : 1) * 100,
  );

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  return (
    <SettingsPanel>
      <PanelTitle>Sound</PanelTitle>
      <PixelToggle
        checked={cfg.uiSoundsEnabled !== false}
        label="Enable UI sounds"
        onChange={(uiSoundsEnabled) =>
          void patch({ uiSoundsEnabled, typingSoundEnabled: false })
        }
      />
      <Field label="Volume">
        <div className="settings-sound-volume-row">
          <input
            type="range"
            className="settings-sound-range"
            min={0}
            max={100}
            step={5}
            value={volPct}
            disabled={cfg.uiSoundsEnabled === false}
            onChange={(e) => {
              const uiSoundsVolume = Number(e.target.value) / 100;
              setCfg({ ...cfg, uiSoundsVolume });
            }}
            onMouseUp={(e) => {
              const uiSoundsVolume = Number((e.target as HTMLInputElement).value) / 100;
              void patch({ uiSoundsVolume });
            }}
          />
          <span className="settings-sound-volume-val">{volPct}%</span>
        </div>
      </Field>
      <Field label="Sound pack">
        <ThemedSelect
          value={SOUND_PACKS.some((p) => p.value === cfg.uiSoundPack) ? String(cfg.uiSoundPack) : "signal"}
          options={SOUND_PACKS}
          onChange={(uiSoundPack) => void patch({ uiSoundPack })}
        />
      </Field>
      <Field label="Melody pack">
        <ThemedSelect
          value="nest"
          options={MELODY_PACKS}
          onChange={(uiMelodyPack) => void patch({ uiMelodyPack })}
        />
      </Field>
    </SettingsPanel>
  );
}
