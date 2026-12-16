import { useMemo, useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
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
    return next;
  }

  async function addBlocked() {
    const id = Number(draft);
    if (!Number.isFinite(id) || id < 1 || id > 64) return;
    if (blocked.includes(id)) {
      setDraft("");
      return;
    }
    const nextIds = [...blocked, id].sort((a, b) => a - b);
    try {
      const { blockPeer } = await import("../../../../renderer/peer-trust.js");
      blockPeer(id);
    } catch {
      /* optional local sync */
    }
    await patch({ blockedPeerIds: nextIds });
    setDraft("");
    try {
      const { showAppToast } = await import("../../../../renderer/toasts.js");
      showAppToast({
        title: `Blocked #${id}`,
        body: "Preemptive block — works even if that peer was never seen.",
        durationMs: 3500,
      });
    } catch {
      /* ignore */
    }
  }

  async function removeBlocked(id: number) {
    try {
      const { unblockPeer } = await import("../../../../renderer/peer-trust.js");
      unblockPeer(id);
    } catch {
      /* optional */
    }
    await patch({ blockedPeerIds: blocked.filter((x) => x !== id) });
  }

  function toggleTrusted(id: number) {
    const next = trusted.includes(id)
      ? trusted.filter((x) => x !== id)
      : [...trusted, id].sort((a, b) => a - b);
    void patch({ trustedPeerIds: next });
  }

  return (
    <SettingsPanel className="settings-panel--privacy">
      <PanelTitle hint="Enter any BLIP ID 1–64 to block it preemptively, even if that peer has never appeared on the mesh.">
        Privacy
      </PanelTitle>
      <Field label="Block BLIP ID" hint="Blocks by ID — no prior contact required.">
        <div className="privacy-block-row">
          <input
            className="input"
            value={draft}
            placeholder="1–64"
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 2))}
            onKeyDown={(e) => {
              if (e.key === "Enter") void addBlocked();
            }}
          />
          <button type="button" className="btn btn-lang" onClick={() => void addBlocked()}>
            Block
          </button>
        </div>
      </Field>
      <div
        className={`settings-list-panel settings-blocked-list${
          blocked.length === 0 ? " settings-list-panel--empty" : ""
        }`}
      >
        {blocked.length === 0 ? (
          <p className="hint">No blocked peers.</p>
        ) : (
          blocked.map((id) => (
            <div key={id} className="privacy-peer-row">
              <span>#{id}</span>
              <button
                type="button"
                className="btn btn-lang"
                onClick={() => void removeBlocked(id)}
              >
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
