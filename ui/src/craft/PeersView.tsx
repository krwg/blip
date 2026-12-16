import { useEffect, useState } from "react";
import { mountCraftComponent } from "./mount";

type Peer = {
  blipId: number;
  displayName?: string;
  presence?: string;
  customStatus?: string;
  online?: boolean;
  latencyMs?: number | null;
};

export function PeersView({
  onMessage,
  onDial,
}: {
  onMessage: (blipId: number) => void;
  onDial: (blipId: number) => void;
}) {
  const [peers, setPeers] = useState<Peer[]>([]);

  useEffect(() => {
    let un = () => {};
    void (async () => {
      const payload = await window.blip?.getPeers?.();
      const list = Array.isArray(payload)
        ? payload
        : ((payload as { peers?: Peer[] })?.peers ?? []);
      setPeers(list as Peer[]);
      un = window.blip?.onPeersUpdated?.((data: unknown) => {
        const next = Array.isArray(data)
          ? data
          : ((data as { peers?: Peer[] })?.peers ?? []);
        setPeers(next as Peer[]);
      }) || (() => {});
    })();
    return () => un();
  }, []);

  const sorted = [...peers].sort((a, b) => a.blipId - b.blipId);

  return (
    <div className="view peers-view">
      <h2 className="section-title">Peers</h2>
      <p className="hint">LoomV1 discovery — online mesh peers.</p>
      <div className="peers-list settings-list-panel">
        {sorted.length === 0 ? (
          <p className="hint">No peers yet.</p>
        ) : (
          sorted.map((p) => (
            <div key={p.blipId} className="peer-row" style={{ display: "flex", gap: 8, alignItems: "center", padding: 8 }}>
              <strong>#{p.blipId}</strong>
              <span>{p.displayName || "Peer"}</span>
              <span className="hint">{p.presence || "online"}</span>
              {p.latencyMs != null ? <span className="hint">{p.latencyMs}ms</span> : null}
              <span style={{ flex: 1 }} />
              <button type="button" className="btn btn-lang" onClick={() => onMessage(p.blipId)}>
                Message
              </button>
              <button type="button" className="btn" onClick={() => onDial(p.blipId)}>
                Dial
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function mountPeersView(
  el: HTMLElement,
  props: { onMessage: (id: number) => void; onDial: (id: number) => void },
): () => void {
  return mountCraftComponent(el, PeersView, props);
}
