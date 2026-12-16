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

/** Mounted into an element that already has `.view.peers-view`. */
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
      un =
        window.blip?.onPeersUpdated?.((data) => {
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
    <>
      <h2 className="section-title">Peers</h2>
      <p className="hint">LoomV1 discovery — online mesh peers.</p>
      <div className="peers-list">
        {sorted.length === 0 ? (
          <p className="hint">No peers yet.</p>
        ) : (
          sorted.map((p) => (
            <div
              key={p.blipId}
              className={`peer-row glass${p.online === false ? " offline" : ""}`}
            >
              <div className="peer-info">
                <span className="peer-name">{p.displayName || "Peer"}</span>
                <span className="peer-id">#{p.blipId}</span>
                <span
                  className={`peer-pulse${p.online === false ? " peer-pulse--offline" : " peer-pulse--live"}`}
                >
                  {p.online === false ? "offline" : "online"}
                </span>
              </div>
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
    </>
  );
}

export function mountPeersView(
  el: HTMLElement,
  props: { onMessage: (id: number) => void; onDial: (id: number) => void },
): () => void {
  return mountCraftComponent(el, PeersView, props);
}
