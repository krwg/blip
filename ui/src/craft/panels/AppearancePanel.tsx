import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  SectionSubtitle,
  PixelToggle,
  ThemedSelect,
  type CraftPanelCtx,
} from "../primitives";

const THEMES = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "auto", label: "Auto" },
];

const CHROME = [
  { value: "auto", label: "Auto" },
  { value: "windows", label: "Windows" },
  { value: "mac", label: "Mac" },
];

export function AppearancePanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const theme = String(cfg.themeMode || cfg.theme || "dark");
  const skin = cfg.uiSkin === "nest" ? "nest" : "pixel";
  const chrome = String(cfg.windowControlStyle || "auto");

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
    ctx.refresh?.();
  }

  return (
    <SettingsPanel>
      <PanelTitle>Appearance</PanelTitle>
      <PixelToggle
        checked={skin === "nest"}
        label="Nest UI (secondary)"
        onChange={(checked) => void patch({ uiSkin: checked ? "nest" : "pixel" })}
      />
      <SectionSubtitle>Theme</SectionSubtitle>
      <ThemedSelect
        value={theme}
        options={THEMES}
        onChange={(themeMode) =>
          void patch({
            themeMode,
            accentId: "mint",
            animatedBgId: "none",
            accentCustomHex: "",
            reactiveBackground: false,
          })
        }
      />
      <SectionSubtitle>Window controls</SectionSubtitle>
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
