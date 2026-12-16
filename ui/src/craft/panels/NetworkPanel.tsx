import { useEffect, useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  Hint,
  Field,
  type CraftPanelCtx,
} from "../primitives";

export function NetworkPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const [diag, setDiag] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    void window.blip?.getNetworkDiagnostics?.().then((d: Record<string, unknown>) =>
      setDiag(d || null),
    );
  }, []);

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  return (
    <SettingsPanel>
      <PanelTitle>Network</PanelTitle>
      <Hint>LoomV1 discovery + TCP mesh ports.</Hint>
      <Field label="UDP port">
        <input
          className="blip-select"
          type="number"
          value={Number(cfg.udpPort) || 42069}
          onChange={(e) => setCfg({ ...cfg, udpPort: Number(e.target.value) })}
          onBlur={() => void patch({ udpPort: Number(cfg.udpPort) || 42069 })}
        />
      </Field>
      <Field label="TCP port">
        <input
          className="blip-select"
          type="number"
          value={Number(cfg.tcpPort) || 42070}
          onChange={(e) => setCfg({ ...cfg, tcpPort: Number(e.target.value) })}
          onBlur={() => void patch({ tcpPort: Number(cfg.tcpPort) || 42070 })}
        />
      </Field>
      {diag ? (
        <pre className="hint" style={{ textAlign: "left", whiteSpace: "pre-wrap" }}>
          {JSON.stringify(diag, null, 2)}
        </pre>
      ) : null}
    </SettingsPanel>
  );
}
