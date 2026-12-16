import { useState } from "react";
import { mountCraftComponent } from "./mount";

/** Mounted into an element that already has `.view.dial-view`. */
export function DialView({
  selfId,
  onMessage,
  onCall,
}: {
  selfId: number;
  onMessage: (id: number) => void;
  onCall: (id: number) => void;
}) {
  const [raw, setRaw] = useState("");
  const [invalid, setInvalid] = useState(false);

  function parseId(value: string): number | null {
    const id = Number(value);
    if (!Number.isFinite(id) || id < 1 || id > 64 || id === selfId) return null;
    return id;
  }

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

  function act(kind: "call" | "message") {
    const id = parseId(raw);
    if (id == null) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    if (kind === "call") onCall(id);
    else onMessage(id);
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
        <div className="dial-actions">
          <button type="button" className="btn btn-accent" onClick={() => act("call")}>
            CALL
          </button>
          <button type="button" className="btn btn-accent" onClick={() => act("message")}>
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
    onMessage: (id: number) => void;
    onCall: (id: number) => void;
  },
): () => void {
  return mountCraftComponent(el, DialView, props);
}
