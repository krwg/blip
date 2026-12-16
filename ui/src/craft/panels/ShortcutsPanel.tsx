import { PanelTitle, SettingsPanel } from "../primitives";

const ROWS = [
  ["Dial", "Alt+1"],
  ["Peers", "Alt+2"],
  ["Chat", "Alt+3"],
  ["Settings", "Alt+4 / Ctrl+,"],
  ["Do not disturb", "Ctrl+D"],
  ["Close chat / profile", "Esc"],
];

export function ShortcutsPanel() {
  return (
    <SettingsPanel className="settings-panel--shortcuts">
      <PanelTitle hint="Global shortcuts apply when enabled under System / Developer.">
        Shortcuts
      </PanelTitle>
      <h3 className="section-subtitle settings-shortcuts-caption">Keyboard map</h3>
      <div className="settings-shortcuts-panel settings-list-panel">
        {ROWS.map(([label, key]) => (
          <div key={key} className="settings-shortcut-row">
            <span>{label}</span>
            <code>{key}</code>
          </div>
        ))}
      </div>
    </SettingsPanel>
  );
}
