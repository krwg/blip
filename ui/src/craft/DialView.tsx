import { useState } from "react";
import { mountCraftComponent } from "./mount";

export function DialView({
  selfId,
  onlineCount,
  onMessage,
  onCall,
}: {
  selfId: number;
  onlineCount: number;
  onMessage: (id: number) => void;
  onCall: (id: number) => void;
}) {
  const [raw, setRaw] = useState("");
  const id = Number(raw);
  const valid = Number.isFinite(id) && id >= 1 && id <= 64 && id !== selfId;

  return (
    <div className="view dial-view" style={{ textAlign: "center", padding: 24 }}>
      <h2 className="section-title">ENTER BLIP ID</h2>
      <p className="hint">1–64</p>
      <input
        className="blip-select"
        style={{ maxWidth: 160, textAlign: "center", fontSize: 20 }}
        value={raw}
        placeholder="1–64"
        onChange={(e) => setRaw(e.target.value.replace(/[^\d]/g, "").slice(0, 2))}
      />
      <div className="hint" style={{ marginTop: 12 }}>
        Online {onlineCount} · Your ID #{selfId} · Mesh 64
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
        <button
          type="button"
          className="btn btn-accent"
          disabled={!valid}
          onClick={() => valid && onCall(id)}
        >
          CALL
        </button>
        <button
          type="button"
          className="btn btn-lang"
          disabled={!valid}
          onClick={() => valid && onMessage(id)}
        >
          MESSAGE
        </button>
      </div>
    </div>
  );
}

export function mountDialView(
  el: HTMLElement,
  props: {
    selfId: number;
    onlineCount: number;
    onMessage: (id: number) => void;
    onCall: (id: number) => void;
  },
): () => void {
  return mountCraftComponent(el, DialView, props);
}
