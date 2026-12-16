import { useState } from "react";
import { mountCraftComponent } from "./mount";

/** Mounted into an element that already has `.view.dial-view`. */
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
  const [invalid, setInvalid] = useState(false);
  const id = Number(raw);
  const valid = Number.isFinite(id) && id >= 1 && id <= 64 && id !== selfId;

  function onInput(value: string) {
    const next = value.replace(/\D/g, "").slice(0, 2);
    setRaw(next);
    if (next.length >= 2) {
      const n = Number(next);
      setInvalid(!Number.isFinite(n) || n < 1 || n > 64);
    } else {
      setInvalid(false);
    }
  }

  return (
    <div className="dial-center">
      <h2 className="section-title dial-title">ENTER BLIP ID</h2>
      <div className="dial-body">
        <input
          type="text"
          className="input dial-input"
          maxLength={2}
          inputMode="numeric"
          placeholder="1–64"
          value={raw}
          onChange={(e) => onInput(e.target.value)}
        />
        <p className={`hint dial-error${invalid ? "" : " hidden"}`}>
          This number is not available. Use 1–64.
        </p>
        <div className="dial-stats hint">
          Online {onlineCount} · Your ID #{selfId} · Mesh 64
        </div>
        <div className="dial-actions">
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
            className="btn btn-accent"
            disabled={!valid}
            onClick={() => valid && onMessage(id)}
          >
            MESSAGE
          </button>
        </div>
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
