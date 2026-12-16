import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  SectionSubtitle,
  PixelToggle,
  ThemedSelect,
  Field,
  type CraftPanelCtx,
} from "../primitives";

const THEMES = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "auto", label: "Auto (system)" },
];

const SKINS = [
  { value: "pixel", label: "CraftUI (default)" },
  { value: "nest", label: "NestUI 1.4" },
];

const CHROME = [
  { value: "auto", label: "Auto" },
  { value: "windows", label: "Windows" },
  { value: "mac", label: "Mac (traffic lights)" },
];

export function AppearancePanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const theme = String(cfg.theme || cfg.themeMode || "dark");
  const skin = cfg.uiSkin === "nest" ? "nest" : "pixel";
  const chrome = String(cfg.windowControlStyle || "auto");
  const glass = Math.round((Number(cfg.nestGlassStrength) || 1) * 100);
  const radius = Math.round((Number(cfg.nestRadiusScale) || 1) * 100);

  async function patch(p: Record<string, unknown>) {
    const optimistic = { ...cfg, ...p };
    setCfg(optimistic);
    try {
      const { applyAppearance } = await import("../../../../renderer/appearance.js");
      applyAppearance(optimistic);
    } catch {
      /* ignore */
    }
    const next = await ctx.saveConfig(p);
    setCfg(next);
    try {
      const { applyAppearance } = await import("../../../../renderer/appearance.js");
      applyAppearance(next);
    } catch {
      /* ignore */
    }
    return next;
  }

  return (
    <SettingsPanel>
      <PanelTitle>Appearance</PanelTitle>

      <SectionSubtitle hint="NestUI 1.4 is an alternative look — softer chrome and SF-style type. CraftUI keeps the pixel grid aesthetic.">
        UI skin
      </SectionSubtitle>
      <ThemedSelect value={skin} options={SKINS} onChange={(uiSkin) => void patch({ uiSkin })} />

      <SectionSubtitle hint="Dark, light, or follow the OS appearance.">Theme</SectionSubtitle>
      <ThemedSelect
        value={theme}
        options={THEMES}
        onChange={(themeMode) =>
          void patch({
            themeMode,
            theme: themeMode,
          })
        }
      />

      {skin === "nest" ? (
        <>
          <SectionSubtitle>NestUI tuning</SectionSubtitle>
          <Field label={`Glass strength ${glass}%`}>
            <input
              type="range"
              className="settings-range"
              min={60}
              max={140}
              step={5}
              value={glass}
              onChange={(e) =>
                setCfg({ ...cfg, nestGlassStrength: Number(e.target.value) / 100 })
              }
              onMouseUp={(e) =>
                void patch({
                  nestGlassStrength: Number((e.target as HTMLInputElement).value) / 100,
                })
              }
              onTouchEnd={(e) =>
                void patch({
                  nestGlassStrength: Number((e.target as HTMLInputElement).value) / 100,
                })
              }
            />
          </Field>
          <Field label={`Corner radius ${radius}%`}>
            <input
              type="range"
              className="settings-range"
              min={75}
              max={135}
              step={5}
              value={radius}
              onChange={(e) =>
                setCfg({ ...cfg, nestRadiusScale: Number(e.target.value) / 100 })
              }
              onMouseUp={(e) =>
                void patch({
                  nestRadiusScale: Number((e.target as HTMLInputElement).value) / 100,
                })
              }
              onTouchEnd={(e) =>
                void patch({
                  nestRadiusScale: Number((e.target as HTMLInputElement).value) / 100,
                })
              }
            />
          </Field>
        </>
      ) : null}

      <SectionSubtitle hint="Mac style puts red / yellow / green traffic lights on the left.">
        Window controls
      </SectionSubtitle>
      <ThemedSelect
        value={chrome}
        options={CHROME}
        onChange={(windowControlStyle) => {
          void patch({ windowControlStyle }).then(() => {
            window.dispatchEvent(new CustomEvent("blip-window-chrome-changed"));
          });
        }}
      />

      <PixelToggle
        checked={cfg.uiMotion !== false}
        label="UI motion"
        onChange={(uiMotion) => void patch({ uiMotion })}
      />
      <PixelToggle
        checked={!!cfg.reduceMotion}
        label="Reduce motion"
        onChange={(reduceMotion) => void patch({ reduceMotion })}
      />
    </SettingsPanel>
  );
}
