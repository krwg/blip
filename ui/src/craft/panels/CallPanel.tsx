import { useEffect, useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  Field,
  ThemedSelect,
  PixelToggle,
  type CraftPanelCtx,
} from "../primitives";

const QUALITY = [
  { value: "max", label: "Max" },
  { value: "high", label: "High" },
  { value: "balanced", label: "Balanced" },
  { value: "low", label: "Low" },
];

type DeviceOpt = { value: string; label: string };

async function listDevices(kind: MediaDeviceKind): Promise<DeviceOpt[]> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: kind === "audioinput",
      video: false,
    });
    stream.getTracks().forEach((t) => t.stop());
  } catch {
    /* permission optional for listing */
  }
  const all = await navigator.mediaDevices.enumerateDevices();
  return all
    .filter((d) => d.kind === kind)
    .map((d) => ({
      value: d.deviceId,
      label: d.label || `${kind} (${d.deviceId.slice(0, 8)}…)`,
    }));
}

export function CallPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const [mics, setMics] = useState<DeviceOpt[]>([{ value: "", label: "System default" }]);
  const [outs, setOuts] = useState<DeviceOpt[]>([{ value: "", label: "System default" }]);

  useEffect(() => {
    void (async () => {
      const [inDev, outDev] = await Promise.all([
        listDevices("audioinput"),
        listDevices("audiooutput"),
      ]);
      setMics([{ value: "", label: "System default" }, ...inDev]);
      setOuts([{ value: "", label: "System default" }, ...outDev]);
    })();
  }, []);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  return (
    <SettingsPanel className="settings-panel--call">
      <PanelTitle hint="Media path is still WIP on Tauri — devices and quality prefs are saved.">
        Call
      </PanelTitle>
      <Field label="Microphone">
        <ThemedSelect
          value={String(cfg.audioInputDeviceId || "")}
          options={mics}
          onChange={(audioInputDeviceId) => void patch({ audioInputDeviceId })}
        />
      </Field>
      <Field label="Output">
        <ThemedSelect
          value={String(cfg.audioOutputDeviceId || "")}
          options={outs}
          onChange={(audioOutputDeviceId) => void patch({ audioOutputDeviceId })}
        />
      </Field>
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
      <PixelToggle
        checked={!!cfg.pushToTalkEnabled}
        label="Push to talk"
        onChange={(pushToTalkEnabled) => void patch({ pushToTalkEnabled })}
      />
    </SettingsPanel>
  );
}
