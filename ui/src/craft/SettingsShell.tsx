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
      return <AboutPanel />;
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
            <p className="settings-empty-symbol" aria-hidden="true">
              ◎
            </p>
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
