import type { ReactNode, ChangeEvent } from "react";

export function PanelTitle({ children }: { children: ReactNode }) {
  return (
    <div className="settings-panel-title-row">
      <h2 className="settings-panel-title">{children}</h2>
    </div>
  );
}

export function SectionSubtitle({ children }: { children: ReactNode }) {
  return <h3 className="section-subtitle">{children}</h3>;
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="hint settings-empty-hint">{children}</p>;
}

export function SettingsPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`settings-panel settings-panel--centered ${className}`.trim()}>
      {children}
    </div>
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
      <span className="pixel-toggle-ui" aria-hidden="true" />
      <span className="pixel-toggle-label">{label}</span>
    </label>
  );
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
  return (
    <div className="settings-appearance-control">
      <select
        className="blip-select settings-dropdown"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="settings-field">
      <label className="settings-field-label">{label}</label>
      {children}
    </div>
  );
}

export type CraftPanelCtx = {
  config: Record<string, unknown>;
  saveConfig: (patch: Record<string, unknown>) => Promise<Record<string, unknown>>;
  refresh?: () => void;
};
