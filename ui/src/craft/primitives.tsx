import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type ChangeEvent,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";

export function PanelTitle({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="settings-panel-title-row">
      <div className="settings-title-cluster">
        <h2 className="settings-panel-title">{children}</h2>
        {hint ? <PixelHint text={hint} /> : null}
      </div>
    </div>
  );
}

export function SectionSubtitle({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="section-title-row">
      <div className="settings-title-cluster">
        <h3 className="section-subtitle">{children}</h3>
        {hint ? <PixelHint text={hint} /> : null}
      </div>
    </div>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="hint settings-empty-hint">{children}</p>;
}

export function PixelHint({ text }: { text: string }) {
  return (
    <button
      type="button"
      className="pixel-hint-btn"
      aria-label={text}
      title={text}
      onClick={() => {
        void import("../../../renderer/toasts.js").then(({ showAppToast }) => {
          showAppToast({ title: text, durationMs: 6500 });
        });
      }}
    >
      ?
    </button>
  );
}

export function SettingsPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`settings-panel ${className}`.trim()}>{children}</div>
  );
}

export function PixelToggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="pixel-toggle-row">
      <input
        type="checkbox"
        className="pixel-toggle-input"
        checked={checked}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)}
      />
      <span className="pixel-toggle" aria-hidden="true" />
      <span className="pixel-toggle-label">{label}</span>
    </label>
  );
}

function menuPlacement(btn: HTMLElement): CSSProperties {
  const r = btn.getBoundingClientRect();
  const maxH = Math.min(280, Math.floor(window.innerHeight * 0.45));
  const gap = 4;
  const spaceBelow = window.innerHeight - r.bottom - gap;
  const spaceAbove = r.top - gap;
  const openUp = spaceBelow < Math.min(160, maxH) && spaceAbove > spaceBelow;
  const height = Math.min(maxH, openUp ? spaceAbove : spaceBelow);
  return {
    position: "fixed",
    left: Math.max(8, Math.min(r.left, window.innerWidth - r.width - 8)),
    width: r.width,
    maxHeight: Math.max(120, height),
    zIndex: 9800,
    ...(openUp
      ? { bottom: window.innerHeight - r.top + gap, top: "auto" }
      : { top: r.bottom + gap, bottom: "auto" }),
  };
}

export function ThemedSelect({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const root = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = options.find((o) => o.value === value) || options[0];

  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const place = () => {
      if (btnRef.current) setMenuStyle(menuPlacement(btnRef.current));
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (root.current?.contains(t)) return;
      if ((t as HTMLElement).closest?.(".craft-select__menu")) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="settings-appearance-control craft-select" ref={root}>
      <button
        ref={btnRef}
        type="button"
        className={`blip-select settings-dropdown craft-select__btn${open ? " open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="craft-select__label">{current?.label ?? value}</span>
        <span className="craft-select__chev" aria-hidden="true" />
      </button>
      {open
        ? createPortal(
            <ul
              id={listId}
              className="craft-select__menu glass"
              role="listbox"
              style={menuStyle}
            >
              {options.map((o) => (
                <li key={o.value} role="option" aria-selected={o.value === value}>
                  <button
                    type="button"
                    className={`craft-select__option${o.value === value ? " selected" : ""}`}
                    onClick={() => {
                      onChange(o.value);
                      setOpen(false);
                    }}
                  >
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>,
            document.body,
          )
        : null}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="settings-field">
      <div className="settings-label-row">
        <div className="settings-title-cluster">
          <label className="settings-field-label">{label}</label>
          {hint ? <PixelHint text={hint} /> : null}
        </div>
      </div>
      {children}
    </div>
  );
}

export type CraftPanelCtx = {
  config: Record<string, unknown>;
  saveConfig: (patch: Record<string, unknown>) => Promise<Record<string, unknown>>;
  refresh?: () => void;
  onChangeId?: () => void;
  onFactoryReset?: () => Promise<void>;
  broadcastCustomAvatar?: () => void;
  broadcastProfileGif?: () => void;
};
