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
    <div className="id-grid-wrap">
      <h2 className="section-title">SELECT YOUR BLIP ID</h2>
      <p className="hint">Choose a free number. 8×8. 1–64.</p>
      <div className="id-grid">
        {cells.map((id) => {
          const taken = occupied.has(id) && id !== selectedId;
          const isSel = selected === id;
          const twoDigit = id >= 10;
          return (
            <button
              key={id}
              type="button"
              className={[
                "id-cell",
                twoDigit ? "id-cell--2digit" : "",
                isSel ? "selected" : "",
                taken ? "occupied" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              disabled={taken}
              onClick={() => setSelected(id)}
            >
              <span className="id-cell-num">{id}</span>
              {taken ? <span className="id-cell-cross" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="btn btn-accent"
        disabled={!selected}
        onClick={() => selected && onConfirm(selected)}
      >
        Confirm
      </button>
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
