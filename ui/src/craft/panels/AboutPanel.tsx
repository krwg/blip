import { useEffect, useState } from "react";
import { PanelTitle, SettingsPanel, Hint } from "../primitives";

type Meta = { version?: string; codename?: string; githubUrl?: string };

export function AboutPanel() {
  const [meta, setMeta] = useState<Meta>({});

  useEffect(() => {
    void window.blip?.getAppMetadata?.().then((m: Meta) => setMeta(m || {}));
  }, []);

  return (
    <SettingsPanel className="settings-panel--about">
      <PanelTitle>About</PanelTitle>
      <Hint>
        BLIP {meta.version || "3.0.0"}
        {meta.codename ? ` · ${meta.codename}` : ""}
      </Hint>
      <Hint>CraftUI 1.0 · LoomV1 · CEv1</Hint>
      {meta.githubUrl ? (
        <button
          type="button"
          className="btn btn-lang"
          onClick={() => void window.blip?.openExternal?.(meta.githubUrl)}
        >
          GitHub
        </button>
      ) : null}
    </SettingsPanel>
  );
}
