import { useState } from "react";
import {
  PanelTitle,
  SettingsPanel,
  PixelToggle,
  Field,
  type CraftPanelCtx,
} from "../primitives";

export function NotificationsPanel({ ctx }: { ctx: CraftPanelCtx }) {
  const [cfg, setCfg] = useState(ctx.config);
  const toastSec = Math.max(2, Math.min(60, Number(cfg.toastDurationSec) || 9));

  async function patch(p: Record<string, unknown>) {
    const next = await ctx.saveConfig(p);
    setCfg(next);
    if (typeof p.toastDurationSec === "number") {
      try {
        const { setDefaultToastDurationMs } = await import(
          "../../../../renderer/toast-config.js"
        );
        setDefaultToastDurationMs(p.toastDurationSec * 1000);
      } catch {
        /* ignore */
      }
    }
    return next;
  }

  return (
    <SettingsPanel>
      <PanelTitle hint="Desktop toasts and OS notifications for messages and calls.">
        Notifications
      </PanelTitle>
      <PixelToggle
        checked={cfg.desktopNotifications !== false}
        label="Desktop notifications"
        onChange={(desktopNotifications) => void patch({ desktopNotifications })}
      />
      <PixelToggle
        checked={cfg.desktopCallNotifications !== false}
        label="Call notifications"
        onChange={(desktopCallNotifications) => void patch({ desktopCallNotifications })}
      />
      <PixelToggle
        checked={!!cfg.doNotDisturb}
        label="Do not disturb"
        onChange={(doNotDisturb) => {
          void patch({ doNotDisturb }).then(async () => {
            try {
              const { showAppToast } = await import("../../../../renderer/toasts.js");
              showAppToast({
                title: doNotDisturb ? "Do Not Disturb on" : "Do Not Disturb off",
                body: doNotDisturb
                  ? "Notifications and UI sounds muted."
                  : "Notifications and UI sounds restored.",
                durationMs: 3500,
              });
            } catch {
              /* ignore */
            }
          });
        }}
      />
      <Field
        label={`Toast duration ${toastSec}s`}
        hint="DND silences UI sounds while you stay reachable on the mesh."
      >
        <div className="settings-sound-volume-row">
          <input
            type="range"
            className="settings-range"
            min={2}
            max={60}
            step={1}
            value={toastSec}
            onChange={(e) =>
              setCfg({ ...cfg, toastDurationSec: Number(e.target.value) })
            }
            onMouseUp={(e) => {
              const toastDurationSec = Number((e.target as HTMLInputElement).value) || 9;
              void patch({ toastDurationSec });
            }}
            onTouchEnd={(e) => {
              const toastDurationSec = Number((e.target as HTMLInputElement).value) || 9;
              void patch({ toastDurationSec });
            }}
          />
          <span className="settings-sound-volume-val">{toastSec}s</span>
        </div>
      </Field>
    </SettingsPanel>
  );
}
