import { useMemo, useState } from "react";
import { mountCraftComponent } from "./mount";

export function GridView({
  occupiedIds,
  selectedId,
  onConfirm,
}: {
  occupiedIds: number[];
  selectedId: number;
  onConfirm: (id: number) => void;
}) {
  const occupied = useMemo(() => new Set(occupiedIds), [occupiedIds]);
  const [selected, setSelected] = useState(selectedId);

  const cells = Array.from({ length: 64 }, (_, i) => i + 1);

  return (
    <div className="view grid-view">
      <h2 className="section-title">SELECT YOUR BLIP ID</h2>
      <p className="hint">Choose a free number. 8×8. 1–64.</p>
      <div
        className="id-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(8, 1fr)",
          gap: 4,
          maxWidth: 420,
          margin: "0 auto",
        }}
      >
        {cells.map((id) => {
          const taken = occupied.has(id) && id !== selectedId;
          const isSel = selected === id;
          return (
            <button
              key={id}
              type="button"
              className={`btn${isSel ? " selected" : ""}`}
              disabled={taken}
              onClick={() => setSelected(id)}
              style={{ minHeight: 36, opacity: taken ? 0.35 : 1 }}
            >
              {id}
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: 16, textAlign: "center" }}>
        <button
          type="button"
          className="btn btn-accent"
          disabled={!selected}
          onClick={() => selected && onConfirm(selected)}
        >
          Confirm
        </button>
      </div>
    </div>
  );
}

export function mountGridView(
  el: HTMLElement,
  props: {
    occupiedIds: number[];
    selectedId: number;
    onConfirm: (id: number) => void;
  },
): () => void {
  return mountCraftComponent(el, GridView, props);
}
