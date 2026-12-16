import { PanelTitle, SettingsPanel, Hint } from "../primitives";

const ROWS = [
  ["Alt+1", "Dial"],
  ["Alt+2", "Peers"],
  ["Alt+3", "Chat"],
  ["Alt+4", "Settings"],
  ["Ctrl+D", "Do not disturb"],
];

export function ShortcutsPanel() {
  return (
    <SettingsPanel className="settings-panel--shortcuts">
      <PanelTitle>Shortcuts</PanelTitle>
      <Hint>Global shortcuts (when enabled in config).</Hint>
      <div className="settings-shortcuts-panel settings-list-panel settings-list-panel--auto">
        {ROWS.map(([key, label]) => (
          <div key={key} className="settings-field" style={{ display: "flex", gap: 12 }}>
            <code>{key}</code>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </SettingsPanel>
  );
}
