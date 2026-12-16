import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  PixelToggle,
  Field,
  type CraftPanelCtx,
} from "../primitives";

function pct(v: unknown, fallback = 1) {
  return Math.round((typeof v === "number" ? v : fallback) * 100);
}

async function previewSound(
  name: "notify" | "incomingCall",
  volume: number,
  enabled: boolean,
) {
  const { setSoundPrefs, sounds } = await import("../../../../renderer/audio.js");
  setSoundPrefs({
    enabled: true,
    volume: enabled === false ? 0.75 : Math.max(0.05, volume),
    notifyVolume: name === "notify" ? volume : 1,
    callVolume: name === "incomingCall" ? volume : 1,
    soundPack: "signal",
    melodyPack: "nest",
  });
  await sounds.preview(name);
}

export function SoundPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const enabled = cfg.uiSoundsEnabled !== false;
  const masterPct = pct(cfg.uiSoundsVolume, 0.7);
  const notifyPct = pct(cfg.notifySoundsVolume, 1);
  const callPct = pct(cfg.callSoundsVolume, 1);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
    return next;
  }

  return (
    <SettingsPanel>
      <PanelTitle hint="Signal pack only for now.">Sound</PanelTitle>
      <PixelToggle
        checked={enabled}
        label="Enable UI sounds"
        onChange={(uiSoundsEnabled) =>
          void patch({ uiSoundsEnabled, typingSoundEnabled: false, uiSoundPack: "signal" })
        }
      />

      <Field label={`Master volume ${masterPct}%`}>
        <div className="settings-sound-volume-row">
          <input
            type="range"
            className="settings-sound-range"
            min={0}
            max={100}
            step={5}
            value={masterPct}
            disabled={!enabled}
            onChange={(e) => {
              const uiSoundsVolume = Number(e.target.value) / 100;
              setCfg({ ...cfg, uiSoundsVolume });
            }}
            onMouseUp={(e) => {
              const uiSoundsVolume = Number((e.target as HTMLInputElement).value) / 100;
              void patch({ uiSoundsVolume });
            }}
            onTouchEnd={(e) => {
              const uiSoundsVolume = Number((e.target as HTMLInputElement).value) / 100;
              void patch({ uiSoundsVolume });
            }}
          />
          <span className="settings-sound-volume-val">{masterPct}%</span>
        </div>
      </Field>

      <Field label={`Notifications ${notifyPct}%`} hint="Preview plays while dragging.">
        <div className="settings-sound-volume-row">
          <input
            type="range"
            className="settings-sound-range"
            min={0}
            max={100}
            step={5}
            value={notifyPct}
            disabled={!enabled}
            onChange={(e) => {
              const notifySoundsVolume = Number(e.target.value) / 100;
              setCfg({ ...cfg, notifySoundsVolume });
              void previewSound("notify", notifySoundsVolume, enabled);
            }}
            onMouseUp={(e) => {
              const notifySoundsVolume = Number((e.target as HTMLInputElement).value) / 100;
              void patch({ notifySoundsVolume });
            }}
            onTouchEnd={(e) => {
              const notifySoundsVolume = Number((e.target as HTMLInputElement).value) / 100;
              void patch({ notifySoundsVolume });
            }}
          />
          <span className="settings-sound-volume-val">{notifyPct}%</span>
        </div>
      </Field>

      <Field label={`Calls ${callPct}%`} hint="Ringtone loops while previewing.">
        <div className="settings-sound-volume-row">
          <input
            type="range"
            className="settings-sound-range"
            min={0}
            max={100}
            step={5}
            value={callPct}
            disabled={!enabled}
            onChange={(e) => {
              const callSoundsVolume = Number(e.target.value) / 100;
              setCfg({ ...cfg, callSoundsVolume });
              void previewSound("incomingCall", callSoundsVolume, enabled);
            }}
            onMouseUp={(e) => {
              const callSoundsVolume = Number((e.target as HTMLInputElement).value) / 100;
              void patch({ callSoundsVolume });
            }}
            onTouchEnd={(e) => {
              const callSoundsVolume = Number((e.target as HTMLInputElement).value) / 100;
              void patch({ callSoundsVolume });
            }}
          />
          <span className="settings-sound-volume-val">{callPct}%</span>
        </div>
      </Field>
    </SettingsPanel>
  );
}
