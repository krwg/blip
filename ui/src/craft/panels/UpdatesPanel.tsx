import { useState } from "react";
import { PanelTitle, SettingsPanel, Hint } from "../primitives";

export function UpdatesPanel() {
  const [status, setStatus] = useState("Idle");
  const [busy, setBusy] = useState(false);

  async function check() {
    setBusy(true);
    setStatus("Checking…");
    try {
      const r = (await window.blip?.checkForUpdates?.()) as
        | { upToDate?: boolean; version?: string; error?: string }
        | undefined;
      if (r?.error) {
        setStatus(r.error);
        return;
      }
      if (r?.upToDate === false) {
        setStatus(`Update available${r.version ? `: ${r.version}` : ""}`);
        const { showAppToast } = await import("../../../../renderer/toasts.js");
        showAppToast({
          title: "Update available",
          body: r.version || "",
          durationMs: 4500,
        });
        return;
      }
      setStatus("Up to date");
      const { showAppToast } = await import("../../../../renderer/toasts.js");
      showAppToast({ title: "Up to date", durationMs: 3000 });
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e || "check failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsPanel className="settings-panel--updates">
      <PanelTitle hint="Updater packaging for Tauri installs is still rolling out.">
        Updates
      </PanelTitle>
      <Hint>{status}</Hint>
      <button type="button" className="btn btn-lang" disabled={busy} onClick={() => void check()}>
        Check for updates
      </button>
    </SettingsPanel>
  );
}
