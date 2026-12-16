import { mountCraftComponent } from "./mount";
import { AchievementsPanel } from "./AchievementsPanel";
import { AboutPanel } from "./panels/AboutPanel";
import { AppearancePanel } from "./panels/AppearancePanel";
import { SoundPanel } from "./panels/SoundPanel";
import { SystemPanel } from "./panels/SystemPanel";
import { NotificationsPanel } from "./panels/NotificationsPanel";
import { ShortcutsPanel } from "./panels/ShortcutsPanel";
import { TransferPanel } from "./panels/TransferPanel";
import { CallPanel } from "./panels/CallPanel";
import { PrivacyPanel } from "./panels/PrivacyPanel";
import { NetworkPanel } from "./panels/NetworkPanel";
import { UpdatesPanel } from "./panels/UpdatesPanel";
import { ProfilePanel } from "./panels/ProfilePanel";
import { DeveloperPanel } from "./panels/DeveloperPanel";
import type { CraftPanelCtx } from "./primitives";

function SettingsGearIcon() {
  return (
    <span className="settings-empty-gear" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="48" height="48" fill="currentColor">
        <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
      </svg>
    </span>
  );
}

const NAV_GROUPS: { id: string; label: string; items: { id: string; label: string }[] }[] = [
  {
    id: "account",
    label: "Account",
    items: [
      { id: "profile", label: "Profile" },
      { id: "achievements", label: "Achievements" },
    ],
  },
  {
    id: "app",
    label: "App",
    items: [
      { id: "appearance", label: "Appearance" },
      { id: "sound", label: "Sound" },
      { id: "notifications", label: "Notifications" },
    ],
  },
  {
    id: "connection",
    label: "Connection",
    items: [
      { id: "network", label: "Network" },
      { id: "transfer", label: "Transfer" },
      { id: "call", label: "Call" },
      { id: "privacy", label: "Privacy" },
    ],
  },
  {
    id: "system",
    label: "System",
    items: [
      { id: "shortcuts", label: "Shortcuts" },
      { id: "system", label: "System" },
      { id: "updates", label: "Updates" },
      { id: "about", label: "About" },
      { id: "developer", label: "Developer" },
    ],
  },
];

function renderSection(section: string, ctx: CraftPanelCtx) {
  switch (section) {
    case "profile":
      return <ProfilePanel ctx={ctx} />;
    case "achievements":
      return <AchievementsPanel />;
    case "appearance":
      return <AppearancePanel ctx={ctx} />;
    case "sound":
      return <SoundPanel ctx={ctx} />;
    case "notifications":
      return <NotificationsPanel ctx={ctx} />;
    case "network":
      return <NetworkPanel ctx={ctx} />;
    case "transfer":
      return <TransferPanel ctx={ctx} />;
    case "call":
      return <CallPanel ctx={ctx} />;
    case "privacy":
      return <PrivacyPanel ctx={ctx} />;
    case "shortcuts":
      return <ShortcutsPanel />;
    case "system":
      return <SystemPanel ctx={ctx} />;
    case "updates":
      return <UpdatesPanel />;
    case "about":
      return <AboutPanel ctx={ctx} />;
    case "developer":
      return <DeveloperPanel ctx={ctx} />;
    default:
      return <p className="hint">Unknown section: {section}</p>;
  }
}

export function SettingsShell({
  ctx,
  section,
  allowedIds,
  onSectionChange,
}: {
  ctx: CraftPanelCtx;
  section: string | null;
  allowedIds: string[];
  onSectionChange: (id: string | null) => void;
}) {
  const allowed = new Set(allowedIds);

  return (
    <div className="settings-shell">
      <aside className="settings-shell__nav glass">
        {NAV_GROUPS.map((group) => {
          const items = group.items.filter((i) => allowed.has(i.id));
          if (!items.length) return null;
          return (
            <div key={group.id} className="settings-nav-group">
              <div className="settings-nav-group-label">{group.label}</div>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`btn settings-nav-btn${section === item.id ? " selected" : ""}`}
                  onClick={() => onSectionChange(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          );
        })}
      </aside>
      <div className="settings-shell__main">
        {section == null ? (
          <div className="settings-panel settings-panel--empty settings-panel--centered">
            <SettingsGearIcon />
            <h2 className="section-title">Settings</h2>
            <p className="hint">Pick a section from the left.</p>
          </div>
        ) : (
          renderSection(section, ctx)
        )}
      </div>
    </div>
  );
}

export function mountSettingsShell(
  el: HTMLElement,
  props: {
    ctx: CraftPanelCtx;
    section: string | null;
    allowedIds: string[];
    onSectionChange: (id: string | null) => void;
  },
): () => void {
  return mountCraftComponent(el, SettingsShell, props);
}
