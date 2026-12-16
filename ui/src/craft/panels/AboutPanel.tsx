import { useEffect, useRef, useState } from "react";
import { PanelTitle, SettingsPanel, type CraftPanelCtx } from "../primitives";

type Meta = {
  displayName?: string;
  version?: string;
  codename?: string;
  githubUrl?: string;
};

export function AboutPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [meta, setMeta] = useState<Meta>({});
  const [iconUrl, setIconUrl] = useState("");
  const versionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    void window.blip?.getAppMetadata?.().then((m: Meta) => setMeta(m || {}));
    const iconFn = window.blip?.getAppIconUrl as
      | (() => Promise<string | null>)
      | undefined;
    void iconFn?.().then((u) => {
      if (u) setIconUrl(u);
    });
  }, []);

  useEffect(() => {
    const el = versionRef.current;
    if (!el || !ctx) return;
    let cancelled = false;
    void import("../../../../renderer/dev-mode.js").then(({ bindAboutVersionUnlock }) => {
      if (cancelled || !versionRef.current) return;
      bindAboutVersionUnlock(versionRef.current, {
        getConfig: () => ctx.config,
        saveConfig: async (patch) => {
          const next = await ctx.saveConfig(patch);
          ctx.config = next;
          return next;
        },
        onUnlocked: (next) => {
          if (next && typeof next === "object") {
            ctx.config = next as Record<string, unknown>;
          }
          ctx.refresh?.();
        },
      });
    });
    return () => {
      cancelled = true;
    };
  }, [ctx, meta.version]);

  const repo = String(meta.githubUrl || "https://github.com/krwg/blip").replace(/\/$/, "");
  const versionLine = meta.codename
    ? `v${meta.version || "3.0.0"} · ${meta.codename}`
    : `v${meta.version || "3.0.0"}`;

  return (
    <SettingsPanel className="settings-panel--about">
      <PanelTitle hint="Tap the version line seven times to unlock Developer.">
        About
      </PanelTitle>
      <div className="settings-about-hero">
        {iconUrl ? (
          <img className="settings-about-icon" src={iconUrl} alt="BLIP" draggable={false} />
        ) : null}
        <p className="settings-about-line">{meta.displayName || "BLIP"}</p>
        <p className="settings-about-version" ref={versionRef}>
          {versionLine}
        </p>
        <p className="settings-about-tagline">CraftUI 1.0 · NestUI 1.4</p>
      </div>
      <div className="settings-about-meta">
        <div className="settings-about-meta-row">
          <span>License</span>
          <span>MIT</span>
        </div>
        <div className="settings-about-meta-row">
          <span>Made by</span>
          <span>krwg</span>
        </div>
      </div>
      <div className="settings-about-actions">
        <button
          type="button"
          className="btn btn-lang"
          onClick={() => void window.blip?.openExternal?.(repo)}
        >
          GitHub
        </button>
        <button
          type="button"
          className="btn btn-lang"
          onClick={() => void window.blip?.openExternal?.(`${repo}/blob/main/CHANGELOG.md`)}
        >
          Changelog
        </button>
        <button
          type="button"
          className="btn btn-lang"
          onClick={() => void window.blip?.openExternal?.(`${repo}/releases`)}
        >
          Releases
        </button>
      </div>
    </SettingsPanel>
  );
}
