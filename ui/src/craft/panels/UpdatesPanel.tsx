import { PanelTitle, SettingsPanel, Hint } from "../primitives";

export function UpdatesPanel() {
  return (
    <SettingsPanel className="settings-panel--updates">
      <PanelTitle>Updates</PanelTitle>
      <Hint>tauri-plugin-updater packaging is on the backlog.</Hint>
      <button
        type="button"
        className="btn btn-lang"
        onClick={() =>
          void window.blip?.checkForUpdates?.().then((r: { upToDate?: boolean }) => {
            window.alert(r?.upToDate === false ? "Update available" : "Up to date");
          })
        }
      >
        Check for updates
      </button>
    </SettingsPanel>
  );
}
