import { useMemo, useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  Hint,
  Field,
  type CraftPanelCtx,
} from "../primitives";

export function PrivacyPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const [draft, setDraft] = useState("");
  const blocked = useMemo(
    () =>
      (Array.isArray(cfg.blockedPeerIds) ? (cfg.blockedPeerIds as number[]) : []).slice(),
    [cfg.blockedPeerIds],
  );
  const trusted = useMemo(
    () =>
      (Array.isArray(cfg.trustedPeerIds) ? (cfg.trustedPeerIds as number[]) : []).slice(),
    [cfg.trustedPeerIds],
  );

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
  }

  function addBlocked() {
    const id = Number(draft);
    if (!Number.isFinite(id) || id < 1 || id > 64) return;
    if (blocked.includes(id)) return;
    void patch({ blockedPeerIds: [...blocked, id] });
    setDraft("");
  }

  function removeBlocked(id: number) {
    void patch({ blockedPeerIds: blocked.filter((x) => x !== id) });
  }

  function toggleTrusted(id: number) {
    const next = trusted.includes(id)
      ? trusted.filter((x) => x !== id)
      : [...trusted, id];
    void patch({ trustedPeerIds: next });
  }

  return (
    <SettingsPanel className="settings-panel--privacy">
      <PanelTitle>Privacy</PanelTitle>
      <Hint>Blocked peers are dropped from discovery and mesh.</Hint>
      <Field label="Block BLIP ID">
        <div style={{ display: "flex", gap: 8 }}>
          <input
            className="blip-select"
            value={draft}
            placeholder="1–64"
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="button" className="btn btn-lang" onClick={addBlocked}>
            Block
          </button>
        </div>
      </Field>
      <div className="settings-list-panel settings-blocked-list">
        {blocked.length === 0 ? (
          <Hint>No blocked peers.</Hint>
        ) : (
          blocked.map((id) => (
            <div key={id} className="settings-field" style={{ display: "flex", gap: 8 }}>
              <span>#{id}</span>
              <button type="button" className="btn" onClick={() => removeBlocked(id)}>
                Unblock
              </button>
              <button type="button" className="btn" onClick={() => toggleTrusted(id)}>
                {trusted.includes(id) ? "Untrust" : "Trust"}
              </button>
            </div>
          ))
        )}
      </div>
    </SettingsPanel>
  );
}
