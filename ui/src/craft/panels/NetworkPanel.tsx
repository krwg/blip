import { useEffect, useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  Field,
  PixelToggle,
  ThemedSelect,
  type CraftPanelCtx,
} from "../primitives";

const CLIPBOARD = [
  { value: "off", label: "Off" },
  { value: "ask", label: "Ask" },
  { value: "auto", label: "Auto" },
];

export function NetworkPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const [diag, setDiag] = useState<Record<string, unknown> | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void refreshDiag();
  }, []);

  async function refreshDiag() {
    setBusy(true);
    try {
      const d = await window.blip?.getNetworkDiagnostics?.();
      setDiag((d as Record<string, unknown>) || null);
    } catch {
      setDiag(null);
    } finally {
      setBusy(false);
    }
  }

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
    return next;
  }

  return (
    <SettingsPanel>
      <PanelTitle hint="UDP discovery and TCP mesh ports. Restart may be required after port changes.">
        Network
      </PanelTitle>
      <Field label="UDP port" hint="Beacon / discovery port (default 42069).">
        <input
          className="input"
          type="number"
          min={1}
          max={65535}
          value={Number(cfg.udpPort) || 42069}
          onChange={(e) => setCfg({ ...cfg, udpPort: Number(e.target.value) })}
          onBlur={() =>
            void patch({
              udpPort: Math.max(1, Math.min(65535, Number(cfg.udpPort) || 42069)),
            })
          }
        />
      </Field>
      <Field label="TCP port" hint="Encrypted mesh port (default 42070).">
        <input
          className="input"
          type="number"
          min={1}
          max={65535}
          value={Number(cfg.tcpPort) || 42070}
          onChange={(e) => setCfg({ ...cfg, tcpPort: Number(e.target.value) })}
          onBlur={() =>
            void patch({
              tcpPort: Math.max(1, Math.min(65535, Number(cfg.tcpPort) || 42070)),
            })
          }
        />
      </Field>
      <PixelToggle
        checked={cfg.allowUnencryptedMesh !== false}
        label="Allow legacy unencrypted peers"
        onChange={(allowUnencryptedMesh) => void patch({ allowUnencryptedMesh })}
      />
      <PixelToggle
        checked={!!cfg.iceEnabled}
        label="ICE / STUN helpers"
        onChange={(iceEnabled) => void patch({ iceEnabled })}
      />
      <Field label="Clipboard sync" hint="Share clipboard over the mesh when enabled.">
        <ThemedSelect
          value={String(cfg.clipboardSyncMode || "off")}
          options={CLIPBOARD}
          onChange={(clipboardSyncMode) => void patch({ clipboardSyncMode })}
        />
      </Field>
      <div className="settings-id-row">
        <button
          type="button"
          className="btn btn-lang"
          disabled={busy}
          onClick={() => void refreshDiag()}
        >
          {busy ? "Scanning…" : "Refresh diagnostics"}
        </button>
      </div>
      {diag ? (
        <pre className="hint network-diag-pre">{JSON.stringify(diag, null, 2)}</pre>
      ) : (
        <p className="hint">No diagnostics yet.</p>
      )}
    </SettingsPanel>
  );
}
